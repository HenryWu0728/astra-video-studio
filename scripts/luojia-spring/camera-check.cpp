// Validate the moving joins in world space, including times between rendered frames.
#include "camera.h"
#include <cstdio>
#include <cstdlib>

static void check(bool ok, float frame, const char* description) {
  if (!ok) {
    std::fprintf(stderr, "Camera check failed at %.2f: %s\n", frame, description);
    std::exit(1);
  }
}

static View at(float f, int cut) {
  return camera(f, cut, 1920, 1080, 0, 1, 0, 0);
}

static void bridge(int cut, int first, int last) {
  float maxError = 0;
  for (int i = first*4; i <= last*4; ++i) {
    float f = i*.25f;
    auto a = at(f, cut-1), b = at(f, cut);
    // .w on the right vector and forward vector is shot metadata.
    float error = std::max({
      len(a.eye.xyz-b.eye.xyz), len(a.right.xyz-b.right.xyz),
      len(a.up.xyz-b.up.xyz), std::abs(a.up.w-b.up.w),
      len(a.dir.xyz-b.dir.xyz), len(a.flyer.xyz-b.flyer.xyz),
      std::abs(a.flyer.w-b.flyer.w), len(a.nose.xyz-b.nose.xyz),
      len(a.wing.xyz-b.wing.xyz)
    });
    check(error < 1.e-5f, f, "pose mismatch");
    maxError = std::max(error, maxError);
    V diff = a.flyer.xyz-a.eye.xyz;
    float z = simd::dot(diff, a.dir.xyz);
    float x = .5f+.28125f*simd::dot(diff, a.right.xyz)/(a.up.w*z);
    float y = .5f-.5f*simd::dot(diff, a.up.xyz)/(a.up.w*z);
    check(z > 0 && x > .05f && x < .95f && y > .05f && y < .95f, f, "plane outside frame");
  }
  std::printf("Frames %d-%d: max pose error %.8f, plane center inside frame\n", first, last, maxError);
}

int main() {
  for (int i = 0; i < 1020*4; ++i) {
    float frame = .25f*i;
    auto a = at(frame, sceneFor(i/4));
    check(std::abs(len(a.dir.xyz)-1) < .00001f &&
          std::abs(len(a.right.xyz)-1) < .00001f &&
          std::abs(len(a.up.xyz)-1) < .00001f &&
          std::abs(simd::dot(a.up.xyz,a.right.xyz)) < .00001f, frame, "invalid camera frame");
    check(std::abs(len(a.nose.xyz)-1)<.00001f && std::abs(len(a.wing.xyz)-1)<.00001f, frame, "invalid plane orientation");
    check(a.up.w > 0 && a.lens.x > 0 && std::isfinite(a.lens.x), frame, "invalid optics");
  }
  bridge(4, 347, 373);
  bridge(7, 557, 623);
  for(int center : {120,780}) {
    int cut = sceneFor(center);
    auto a=at(center,cut-1), b=at(center,cut);
    check(a.dir.y < -.6f && b.dir.y < -.6f && std::abs(a.dir.y-b.dir.y)<.002f,center,"pitch alignment");
    check(at(center-24,cut-1).dir.y > a.dir.y+.4f &&
          at(center+24,cut).dir.y > b.dir.y+.4f, center, "tilt arc");
    std::printf("Frames around %d: pitch %.2f / %.2f degrees\n",center,
      std::asin(a.dir.y)*180/kPi, std::asin(b.dir.y)*180/kPi);
  }
}
