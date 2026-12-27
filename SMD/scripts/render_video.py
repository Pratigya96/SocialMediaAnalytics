"""
Lightweight FFmpeg helper for SMD Phase 4 video assembly.
Muxes an input visual clip/image with a Gemini voiceover audio file
into either 9:16 (Instagram) or 16:9 (YouTube/Facebook).

Usage:
  python SMD/scripts/render_video.py --input raw.mp4 --audio vo.mp3 --output out.mp4 --ratio 9:16
"""
import argparse
import subprocess
import sys


def build_command(input_path: str, audio_path: str, output_path: str, ratio: str) -> list[str]:
    if ratio == "9:16":
        scale_filter = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
    else:
        scale_filter = "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080"

    return [
        "ffmpeg",
        "-y",
        "-i", input_path,
        "-i", audio_path,
        "-vf", scale_filter,
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "23",
        "-c:a", "aac",
        "-shortest",
        output_path,
    ]


def main() -> int:
    parser = argparse.ArgumentParser(description="Assemble SMD video in 9:16 or 16:9")
    parser.add_argument("--input", required=True, help="Source video path")
    parser.add_argument("--audio", required=True, help="Gemini voiceover audio path")
    parser.add_argument("--output", required=True, help="Output MP4 path")
    parser.add_argument("--ratio", choices=["9:16", "16:9"], default="9:16")
    args = parser.parse_args()

    cmd = build_command(args.input, args.audio, args.output, args.ratio)
    print("Running:", " ".join(cmd))
    return subprocess.call(cmd)


if __name__ == "__main__":
    sys.exit(main())
