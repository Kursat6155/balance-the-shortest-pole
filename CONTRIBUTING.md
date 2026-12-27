# Contributing

Questions about the proof, corrections and new checks are welcome in the issues. Please give the pole length, the delay and the settings if you report a disagreement with the limit.

```bash
node --test tests_web/*.test.mjs
pip install numpy pytest ruff matplotlib
pytest && ruff check .
python analysis/figure.py   # redraws docs/img/gains.png
```
