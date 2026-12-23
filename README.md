# Casebook images

Public permanent image storage for clue photos used by «Дело на пять минут».

## Permanent URLs

Store images under `images/` and use:

`https://raw.githubusercontent.com/Alexbagd84/casebook-images/main/images/<filename>.jpg`

## Upload helper

The repository includes `scripts/upload-image.mjs`. It uses the authenticated GitHub CLI, accepts a local JPG/JPEG/PNG up to 10 MB, rejects unsafe names and existing paths, creates one commit, and prints the permanent raw URL.

```bash
node scripts/upload-image.mjs /absolute/path/photo.jpg
```

Only staged, fictional photos without faces, logos, readable text, or answer-revealing details belong here.
