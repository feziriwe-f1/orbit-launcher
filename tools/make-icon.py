
from PIL import Image, ImageDraw
S = 512
img = Image.new("RGBA", (S,S), (0,0,0,0))
d = ImageDraw.Draw(img)
# rounded square
r = int(S*0.22)
d.rounded_rectangle([0,0,S-1,S-1], radius=r, fill=(11,13,17,255))
# border
d.rounded_rectangle([0,0,S-1,S-1], radius=r, outline=(255,255,255,26), width=3)
lime = (198,255,61,255)
cx, cy = S/2, S/2
# orbit ring (ellipse tilted) approximated by drawing an arc-like ellipse
w = 26
d.ellipse([cx-190, cy-100, cx+190, cy+100], outline=lime, width=w)
# planet
d.ellipse([cx-64, cy-64, cx+64, cy+64], fill=lime)
# cut the ring where it passes behind planet: redraw planet then ring segment above/below
# small moon
d.ellipse([cx+150, cy-150, cx+190, cy-110], fill=(255,255,255,235))
img.save(r"C:/Users/fezir/orbit/src/Orbit/app.ico", sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
img.resize((256,256), Image.LANCZOS).save(r"C:/Users/fezir/orbit/build/icon-preview.png")
print("ok", os.path.getsize(r"C:/Users/fezir/orbit/src/Orbit/app.ico"))
