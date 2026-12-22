// Bundled assets can use alternate display versions. Admin uploads keep their own URLs.
const previews = new Map([
  ["/autopay.png", "/compact/autopay.webp"],
  ["/avatar.png", "/portrait-transparent.png"],
  ["/eduskills-logo.png", "/compact/eduskills-logo.webp"],
  ["/fmy.png", "/compact/fmy.webp"],
  ["/inca.png", "/compact/inca.webp"],
  ["/patientfarmer.png", "/compact/patientfarmer.webp"],
  ["/quizx.png", "/compact/quizx.webp"],
  ["/smartinvestigation.png", "/compact/smartinvestigation.webp"],
  ["/stringaiindialogo.png", "/compact/stringaiindialogo.webp"],
  ["/talenttagger.png", "/compact/talenttagger.webp"],
  ["/vardha-voice.png", "/compact/vardha-voice.webp"],
]);
export function previewImage(src: string) {
  return previews.get(src) ?? src;
}
