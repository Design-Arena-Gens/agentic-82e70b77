import React from "react";
import SingAlong from "./components/SingAlong";

export default function Page() {
  return (
    <main className="container">
      <header className="header">
        <h1>Wash The Germs Away</h1>
        <p className="tagline">A 30-second handwashing sing-along for kids</p>
      </header>
      <SingAlong />
      <footer className="footer">
        <p>
          If this made handwashing fun, please like and share to spread healthy habits!
        </p>
        <p className="hashtags">#Handwashing #KidsRhyme #GermSafety #NurseryRhyme #SingAlong</p>
      </footer>
    </main>
  );
}
