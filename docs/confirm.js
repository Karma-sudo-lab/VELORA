"use strict";
(() => {
  const title = document.getElementById("title");
  const status = document.getElementById("status");
  const button = document.getElementById("confirm");
  const next = document.getElementById("next");
  let token = new URLSearchParams(location.hash.slice(1)).get("token_hash");
  // Keep the one-time token out of HTTP requests to the page host and browser history.
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  const showError = (heading, message, retry) => {
    title.textContent = heading; title.className = "error";
    status.textContent = message;
    button.hidden = !retry; button.disabled = !retry;
    button.textContent = "Réessayer";
  };
  if (!token || !/^[a-zA-Z0-9_-]{20,256}$/.test(token)) {
    token = null;
    showError("Lien de confirmation requis", "Ouvre le lien reçu par e-mail. Si ton adresse est déjà vérifiée, connecte-toi directement dans VELORA.", false);
    return;
  }
  button.disabled = false;
  button.addEventListener("click", async () => {
    if (!token || button.disabled) return;
    button.disabled = true;
    button.textContent = "Vérification…";
    status.textContent = "Confirmation auprès du service VELORA.";
    title.className = "";
    try {
      const response = await fetch("https://ycmtcwckunxzhcziicqy.supabase.co/auth/v1/verify", {
        method: "POST",
        headers: { "apikey": "sb_publishable_MHeYFcyrEPwmW1Pp5Y2TtQ__qZCvpNd", "Content-Type": "application/json" },
        body: JSON.stringify({ token_hash: token, type: "email" }),
        credentials: "omit", cache: "no-store", redirect: "error", referrerPolicy: "no-referrer"
      });
      if (response.status === 429 || response.status >= 500) {
        showError("Service momentanément indisponible", "Réessaie dans quelques instants.", true); return;
      }
      if (!response.ok) {
        token = null;
        showError("Lien expiré, invalide ou déjà utilisé", "Si tu as déjà confirmé ton adresse, connecte-toi dans VELORA. Sinon, demande un nouveau lien.", false); return;
      }
      const result = await response.json();
      // Never persist or forward the returned session or credentials.
      token = null;
      if (!result.user || !result.user.email_confirmed_at) {
        showError("Confirmation non vérifiée", "Nous ne pouvons pas confirmer le résultat. Essaie de te connecter dans VELORA ou demande un nouveau lien.", false); return;
      }
      title.textContent = "Adresse e-mail vérifiée !";
      title.className = "success";
      status.textContent = "Ton adresse a bien été confirmée.";
      button.hidden = true; next.hidden = false;
    } catch {
      showError("Connexion interrompue", "Vérifie ta connexion Internet et réessaie. Si le lien a déjà été utilisé, essaie de te connecter dans VELORA.", true);
    }
  });
})();