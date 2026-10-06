"""still.py OUT.png CLIP T  -> full-res still with Apple's own HDR->SDR colour (LUT fitted on a 1 s window around T)."""
import subprocess, sys, os
out, clip, t = os.path.abspath(sys.argv[1]), sys.argv[2], float(sys.argv[3])
AC = os.path.expanduser("~/Documents/saubhya/edit_tools/apple_color.py")
cube = out + ".cube"
hlg = subprocess.run(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=color_transfer","-of","csv=p=0",clip],capture_output=True,text=True).stdout.strip().startswith("arib")
vf = "format=rgb48le"
if hlg:
    if not os.path.exists(cube):
        subprocess.run(["python3", AC, clip, f"{max(0, t - .5):.2f}", "1.2", cube], check=True, cwd=os.path.dirname(AC))
    vf = f"scale=in_color_matrix=bt2020:in_range=tv,format=rgb48le,lut3d=file={cube}"
subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{t}","-i",clip,"-frames:v","1","-vf",vf,"-pix_fmt","rgb24",out], check=True)
print(out)
