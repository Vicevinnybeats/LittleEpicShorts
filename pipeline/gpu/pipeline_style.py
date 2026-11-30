"""One place for the look, shared by every engine (Hugging Face, Modal, Kaggle). See docs/zelva-style-breakdown.md."""
STYLE = (
    "Vertical 2D animated film still. Ink-and-paint illustration with thin black outlines and sketchy hatching on "
    "hair and beards, slightly caricatured faces with round rosy blush cheeks, flat cel shading on characters, "
    "painterly 3D-feeling background with real depth and atmosphere, strong single key light, long shadows, colored "
    "shadows in navy and plum, muted retro palette of dusty blue, terracotta, salmon, peach, mustard and teal, subtle "
    "paper grain. Cinematic composition, high detail. No text, no letters, no watermark."
)
LIGHT = {
    "warm": "warm golden-hour light, orange and peach highlights",
    "day": "bright clear daylight with soft blue sky light",
    "cool": "cool blue night light, teal and navy tones, one warm lamp as the only key light",
    "neutral": "soft neutral interior light",
    "epic": "epic golden sunset light with god rays and haze",
    "dusk": "dusk light, purple and orange sky",
    "sunset": "golden sunset light streaming through a window",
}
NEG = ("photorealistic, photo, 3d render, plastic, text, letters, watermark, logo, blurry, low resolution, "
       "extra fingers, deformed hands, duplicate person")


def shot_prompt(shot):
    return f"{STYLE} Lighting: {LIGHT.get(shot.get('light'), LIGHT['warm'])}. Scene: {shot['still']}"


def sheet_prompt(desc):
    return (f"{STYLE} Character reference sheet on a plain warm paper background: the same person shown full body "
            f"front view and a large head-and-shoulders portrait. {desc}")


def edit_prompt(shot, chars, ep):
    who = "; ".join(f"reference image {k + 2} is {ep['characters'][c]}" for k, c in enumerate(chars))
    return (f"Replace the blank first image completely with this new scene, keeping the people exactly as in the "
            f"reference images ({who}). " + shot_prompt(shot))
