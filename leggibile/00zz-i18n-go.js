/* avvia le traduzioni (dopo i dizionari) */
i18nStart();
document.querySelectorAll("#tLang button").forEach((b) => {
  b.classList.toggle("on", b.dataset.l === LANG);
  b.onclick = (e) => {
    e.stopPropagation();
    setLang(b.dataset.l);
  };
});
