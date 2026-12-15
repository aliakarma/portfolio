/*
  Applies the saved colour theme before first paint, so a visitor who chose
  light mode never sees a dark flash. Loaded as a blocking external script from
  pages/_document.js because the Content-Security-Policy (vercel.json) forbids
  inline scripts. Dark is the default; components/ThemeToggle.js writes the key.
*/
try {
  if (localStorage.getItem('theme') === 'light') {
    document.documentElement.classList.add('light')
    document.documentElement.classList.remove('dark')
    var tc = document.querySelector('meta[name="theme-color"]')
    if (tc) tc.setAttribute('content', '#faf7f0')
  }
} catch (e) { /* storage blocked: stay on the default theme */ }
