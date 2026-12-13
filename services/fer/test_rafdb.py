"""Checkpoint RAF-DB CPU and adapter to the existing LMS emotion vocabulary."""

import tempfile
import unittest
from pathlib import Path

import numpy as np
import torch
from PIL import Image

import pipeline


class RAFDBAdapterTests(unittest.TestCase):
    def test_missing_checkpoint_fails_explicitly(self):
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaisesRegex(FileNotFoundError, "missing.pt"):
                pipeline.RAFDBRecognizer(Path(directory) / "missing.pt")

    def test_softmax_maps_seven_classes_without_inventing_contempt(self):
        recognizer = object.__new__(pipeline.RAFDBRecognizer)
        recognizer.model = torch.nn.Sequential(torch.nn.Flatten(), torch.nn.Linear(3, 7)).eval()
        with torch.no_grad():
            recognizer.model[1].weight.zero_()
            recognizer.model[1].bias.copy_(torch.tensor([0., 0., 0., 2., 0., 0., 0.]))
        recognizer.transform = lambda image: torch.zeros((3, 1, 1))
        grad_states = []
        recognizer.model.register_forward_hook(lambda *args: grad_states.append(torch.is_grad_enabled()))
        labels, scores = recognizer.predict_emotions(np.zeros((80, 80, 3), dtype=np.uint8), logits=False)
        self.assertEqual(labels, ["Happiness"])
        self.assertEqual(scores.shape, (1, 8))
        np.testing.assert_allclose(scores, [[.07468786, 0, .07468786, .07468786,
                                            .5518728, .07468786, .07468786, .07468786]], atol=1e-6)
        self.assertEqual(grad_states, [False])

    @unittest.skipUnless((Path(__file__).parent / "models/emotions_rafdb.pt").is_file(), "Local checkpoint not supplied")
    def test_real_checkpoint_preprocessing_and_inference(self):
        recognizer = pipeline.RAFDBRecognizer()
        self.assertFalse(recognizer.model.training)
        self.assertEqual(next(recognizer.model.parameters()).device.type, "cpu")
        face = np.full((71, 93, 3), [255, 0, 127], dtype=np.uint8)
        tensor = recognizer.transform(Image.fromarray(face))
        self.assertEqual(tuple(tensor.shape), (3, 224, 224))
        np.testing.assert_allclose(tensor[:, 0, 0].numpy(), [2.2489083, -2.0357143, .4090632], atol=1e-6)
        labels, scores = recognizer.predict_emotions(face, logits=False)
        self.assertTrue(np.isfinite(scores).all())
        self.assertEqual(scores.shape, (1, 8))
        self.assertEqual(float(scores[0, 1]), 0)
        self.assertAlmostEqual(float(scores.sum()), 1, places=5)
        self.assertEqual(labels, [pipeline.LABELS[int(scores.argmax())]])
        self.assertEqual(pipeline.MODEL_NAME, "emotions_rafdb")


if __name__ == "__main__":
    unittest.main()
