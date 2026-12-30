const SUPABASE_URL = "https://ruliocancqpgrxmwxmzx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1bGlvY2FuY3FwZ3J4bXd4bXp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMxMDA4NjQsImV4cCI6MjEwODY3Njg2NH0.Yx68tyvaU1fLXhtN4Wfp-B8pMOktp7w8tE6v7Pn22do";
const SUPABASE_ROW_ID = "main_state";

const CLES_SYNCHRO = [
    "StockCentral",
    "Fournisseurs",
    "analyseOuverte",
    "boutiqueData",
    "caveData",
    "miseCoupe",
    "mouvements",
    "remonteesEffectuees",
    "commandesHDLP",
    "commandesRCLP"
];

function headersSupabase() {
    return {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    };
}

// Envoyer les données (S26 Ultra ou PC -> Supabase)
async function forcerEnvoiCloud() {
    try {
        const payload = {};
        CLES_SYNCHRO.forEach(cle => {
            const val = localStorage.getItem(cle);
            if (val !== null) {
                try {
                    payload[cle] = JSON.parse(val);
                } catch (e) {
                    payload[cle] = val;
                }
            }
        });

        const url = `${SUPABASE_URL}/rest/v1/stockcentral_sync?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}`;
        const res = await fetch(url, {
            method: "PATCH",
            headers: headersSupabase(),
            body: JSON.stringify({
                payload: payload,
                updated_at: new Date().toISOString()
            })
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`HTTP ${res.status} : ${errText}`);
        }

        alert("✅ Données envoyées sur Supabase avec succès !");
    } catch (err) {
        alert("❌ Erreur d'envoi Supabase : " + err.message);
    }
}

// Récupérer les données (Supabase -> PC ou S26 Ultra)
async function forcerSynchroCloud() {
    try {
        const url = `${SUPABASE_URL}/rest/v1/stockcentral_sync?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=payload,updated_at`;
        const res = await fetch(url, {
            method: "GET",
            headers: headersSupabase(false),
            cache: "no-store"
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`HTTP ${res.status} : ${errText}`);
        }

        const rows = await res.json();
        const record = (rows && rows[0] && rows[0].payload) ? rows[0].payload : {};

        CLES_SYNCHRO.forEach(cle => {
            if (record[cle] !== undefined) {
                const valeurCloud = typeof record[cle] === "object"
                    ? JSON.stringify(record[cle])
                    : String(record[cle]);
                Storage.prototype.setItem.call(localStorage, cle, valeurCloud);
            }
        });

        alert("✅ Synchronisation Supabase réussie ! Données à jour.");
        location.reload();
    } catch (err) {
        alert("❌ Erreur de synchro Supabase : " + err.message);
    }
}
let timerSauvegardeAuto = null;

function majStatutCloud(texte, couleur = "#5c6672") {
    const el = document.getElementById("statutCloud");
    if (!el) return;
    el.textContent = texte;
    el.style.color = couleur;
}

async function envoyerCloudSilencieux() {
    if (typeof SUPABASE_URL === "undefined" || typeof SUPABASE_ANON_KEY === "undefined") return;

    majStatutCloud("☁️ Envoi Cloud...", "#1976d2");

    try {
        const payload = {};
        const cles = typeof CLES_SYNCHRO !== "undefined" ? CLES_SYNCHRO : [
            "StockCentral", "Fournisseurs", "analyseOuverte", "boutiqueData",
            "caveData", "miseCoupe", "mouvements", "remonteesEffectuees",
            "commandesHDLP", "commandesRCLP", "filtreCategorie", "filtreStock",
            "categorieDashboard", "stockMiniDashboard"
        ];

        cles.forEach(cle => {
            const val = localStorage.getItem(cle);
            if (val !== null) {
                try { payload[cle] = JSON.parse(val); } catch (e) { payload[cle] = val; }
            }
        });

        const url = `${SUPABASE_URL}/rest/v1/stockcentral_sync?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}`;
        const res = await fetch(url, {
            method: "PATCH",
            headers: headersSupabase(true),
            body: JSON.stringify({
                payload: payload,
                updated_at: new Date().toISOString()
            })
        });

        if (!res.ok) {
            majStatutCloud("⚠️ Cloud : erreur (" + res.status + ")", "#c62828");
            return;
        }

        dernierPayloadCloud = JSON.stringify(payload);
        const heure = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
        majStatutCloud(`☁️ Cloud synchro à ${heure}`, "#2e7d32");
    } catch (err) {
        majStatutCloud("⚠️ Cloud : hors ligne / à vérifier", "#ef6c00");
    }
}

function planifierSauvegardeAuto(delaiMs = 1500) {
    majStatutCloud("☁️ Modif en attente...", "#6c757d");
    clearTimeout(timerSauvegardeAuto);
    timerSauvegardeAuto = setTimeout(() => {
        envoyerCloudSilencieux();
    }, delaiMs);
}

// --- Synchronisation automatique dans les deux sens (comme ma-liste-courses) ---
let dernierPayloadCloud = null;
let recuperationEnCours = false;

// Toute écriture locale d'une clé synchronisée déclenche un envoi automatique,
// y compris depuis les autres modules (commandes, remontées, ventes...).
(function intercepterEcrituresLocales() {
    const setItemOriginal = Storage.prototype.setItem;
    Storage.prototype.setItem = function (cle, valeur) {
        setItemOriginal.call(this, cle, valeur);
        if (this === localStorage && CLES_SYNCHRO.includes(cle)) {
            planifierSauvegardeAuto();
        }
    };
})();

async function recupererCloudSilencieux() {
    if (recuperationEnCours || document.hidden) return;
    // Ne pas recharger pendant une saisie
    const actif = document.activeElement;
    if (actif && ["INPUT", "TEXTAREA", "SELECT"].includes(actif.tagName)) return;
    recuperationEnCours = true;
    try {
        const url = `${SUPABASE_URL}/rest/v1/stockcentral_sync?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=payload,updated_at`;
        const res = await fetch(url, { method: "GET", headers: headersSupabase(), cache: "no-store" });
        if (!res.ok) return;
        const rows = await res.json();
        const record = (rows && rows[0] && rows[0].payload) ? rows[0].payload : null;
        if (!record) return;
        const payloadTexte = JSON.stringify(record);
        if (dernierPayloadCloud === null) {
            // Premier passage : on note l'état cloud sans rien écraser,
            // les données locales de cet appareil font foi au démarrage.
            dernierPayloadCloud = payloadTexte;
            majStatutCloud("☁️ Cloud synchro auto activée", "#2e7d32");
            return;
        }
        if (payloadTexte === dernierPayloadCloud) return;
        // Changement venu d'un autre appareil : appliquer et recharger
        CLES_SYNCHRO.forEach(cle => {
            if (record[cle] !== undefined) {
                const valeurCloud = typeof record[cle] === "object"
                    ? JSON.stringify(record[cle])
                    : String(record[cle]);
                Storage.prototype.setItem.call(localStorage, cle, valeurCloud);
            }
        });
        dernierPayloadCloud = payloadTexte;
        majStatutCloud("☁️ Données reçues d'un autre appareil, rechargement...", "#1976d2");
        setTimeout(() => location.reload(), 600);
    } catch (err) {
        // Hors ligne : on réessaiera au prochain passage
    } finally {
        recuperationEnCours = false;
    }
}

setInterval(recupererCloudSilencieux, 5000);
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) recupererCloudSilencieux();
});
window.addEventListener("online", recupererCloudSilencieux);
