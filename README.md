# My Recipes

A free recipe site on GitHub Pages. Each recipe is one JSON file in `_data/recipes/`.

## Put it online

1. Create a new **public** repo on GitHub (for example `recipes`).
2. Upload all files from this folder, keeping the folders (`_data/recipes`, `assets`).
3. In the repo go to **Settings → Pages**, set **Source** to *Deploy from a branch*, branch `main`, folder `/ (root)`, and save.
4. After a minute the site is at `https://<your-username>.github.io/recipes/`.

## Add a recipe

Create a new file in `_data/recipes/`. The file name (without `.json`) is the recipe's **id**,
e.g. `_data/recipes/lasagne.json` has id `lasagne`. Use lowercase, no spaces (dashes are fine).

```json
{
  "title": "Lasagne",
  "description": "One line about the dish.",
  "tags": ["pasta", "oven"],
  "prep": "30 min",
  "cook": "45 min",
  "servings": "6",
  "image": "assets/lasagne.jpg",
  "ingredients": [
    "500 g minced beef",
    "12 lasagne sheets"
  ],
  "steps": [
    "Brown the mince.",
    "Layer and bake for 45 minutes."
  ],
  "notes": "Optional. Tastes even better the next day."
}
```

Only `title` is required; leave out anything you don't need. `image` is optional (upload the photo to `assets/`).
Text can use `**bold**` and `*italic*`.

Watch the JSON commas: every item in a list except the last needs one. If a recipe breaks the site,
paste it into https://jsonlint.com to find the mistake.

## empty example


```json
{
  "title": "Kip, rijst, Curry",
  "description": "",
  "tags": "",
  "prep": "",
  "servings": "",
  "image": "",
  "ingredients": "",
  "notes": ""
}
```

## Use another recipe inside a recipe

Put it in the ingredient list as an object with `recipe` (the id) and an optional `amount`:

```json
"ingredients": [
  "600 g chicken breast",
  { "recipe": "currysaus", "amount": "1 batch" }
]
```

You can also attach it to a step:

```json
"steps": [
  { "text": "Make the curry sauce.", "recipe": "currysaus" }
]
```

What you get:

- A link to the curry sauce with a **dropdown preview** of its ingredients and steps.
- An **"Everything you need"** list on the dish page that combines the dish's ingredients with those of
  every recipe it uses (nested recipes too), grouped and with tick boxes for shopping.
- A **"Used in"** list on the curry sauce page that links back to every dish that uses it.

Change the site name and tagline in `_config.yml`.
