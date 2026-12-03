# Reusable library (indexed by mybrain)

Everything a story can reuse, so each new short starts from approved assets instead of from zero.
mybrain maps these Markdown/JSON files (images are stored next to them; mybrain itself does not read images
without a local Ollama). Ask it: `mybrain query "which characters wear a bowler hat"`.

| Folder | What | Registry |
|---|---|---|
| `style/` | The locked ink-cel look: style bible, approved **style anchor** image, palettes | `style/ink-cel.md` |
| `characters/` | Recurring cast: three-view sheet + expression heads per character, which stories used them | `characters/registry.json` |
| `textures/` | Paper grain, mottling, ink ticks, cloth patterns, stone/wood marks used by the finish pass | `textures/registry.json` |
| `sets/` | Reusable locations (sky / back / middle / foreground layers) | `sets/registry.json` |

## Rules
1. Nothing enters the library until the owner approves it (anchor, each character sheet, each set).
2. Every generated shot is an edit of the **approved anchor** with the character sheet as reference image 1.
   Never an edit of an edit (that is how drift starts).
3. A character is reused by id; its sheet is never regenerated, only extended (new expression head = new file).
4. After adding anything: `mybrain update .` so the map knows about it.
