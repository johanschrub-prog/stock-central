let commandesRCLP = JSON.parse(localStorage.getItem("commandesRCLP")) || [];
let focusRechercheReceptionRCLP = false;
let filtreRechercheReceptionRCLP = "";
let filtreDateDebutReceptionRCLP = "";
let filtreDateFinReceptionRCLP = "";
let filtreFactureReceptionRCLP = false;
let commandeRCLPCourante = {};
let commandeRCLPArticles = {};
let fournisseurCommandeRCLP = "";
let destinationDefautRCLP = localStorage.getItem("destinationDefautRCLP") || "RCLP VIN";
let filtreFactureRecueRCLP = false;
let filtreSansFactureRCLP = false;

function ouvrirCommandeRCLP(){
    document.getElementById("cards").innerHTML = `
    <div class="card" style="text-align: center; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); padding: 20px; background: #fff;">
        <div style="text-align: left; margin-bottom: 15px;">
            <button onclick="changerSite('APPLICATIONS')" style="padding: 6px 14px; font-weight: bold; border-radius: 6px; cursor: pointer; border: 1px solid #ccc; background: #f8f9fa;">
                ⬅ Retour
            </button>
        </div>
        <h2 style="margin-top: 0; color: #333; font-size: 20px;">📦 Commandes RCLP</h2>
        <br>
        <div style="display: flex; flex-direction: column; gap: 15px; max-width: 600px; margin: 0 auto;">
            <div style="width: 100%;">
                <button onclick="nouvelleCommandeRCLP()" style="width: 100%; height: 70px; font-size: 16px; font-weight: bold; background: #28a745; color: white; border: none; border-radius: 8px; cursor: pointer;">
                    ➕ Nouvelle commande
                </button>
            </div>
            <div style="display: flex; gap: 4%; width: 100%;">
                <button onclick="listeCommandesRCLP()" style="width: 48%; height: 70px; font-size: 16px; font-weight: bold; background: #1976d2; color: white; border: none; border-radius: 8px; cursor: pointer;">
                    📋 Commandes enregistrées
                </button>
                <button onclick="listeCommandesReceptionneesRCLP()" style="width: 48%; height: 70px; font-size: 16px; font-weight: bold; background: #ff9800; color: white; border: none; border-radius: 8px; cursor: pointer;">
                    ✅ Réceptionnées
                </button>
            </div>
        </div>
        
        <hr style="margin-top: 25px; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 14px; margin-bottom: 0;">Sélectionnez une action.</p>
    </div>
    `;
}

function nouvelleCommandeRCLP(){
    const totalInitial = Object.values(commandeRCLPArticles).reduce((t, a) => t + Number(a.montant || 0), 0);

    document.getElementById("cards").innerHTML = `
    <div class="card" style="border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); padding: 20px; background: #fff;">
        <div style="margin-bottom: 15px;">
            <button onclick="ouvrirCommandeRCLP()" style="padding: 6px 14px; font-weight: bold; border-radius: 6px; cursor: pointer; border: 1px solid #ccc; background: #f8f9fa;">
                ⬅ Retour
            </button>
        </div>
        
        <h2 style="margin-top: 0; color: #333; font-size: 20px;">➕ Nouvelle commande RCLP</h2>
        <br>
        <div style="margin-bottom: 15px;">
            <label style="font-size: 13px; font-weight: bold; color: #495057; display: block; margin-bottom: 5px;">🏢 Fournisseur</label>
            <input
            id="fournisseurCommandeRCLP"
            list="listeFournisseurs"
            placeholder="Choisir un fournisseur"
            oninput="chargerArticlesCommandeRCLP()"
            style="width: 100%; padding: 10px; font-size: 16px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box;">
            <datalist id="listeFournisseurs">
            ${
                typeof fournisseurs !== 'undefined' ? fournisseurs.map(f => `<option value="${f.nom}">`).join("") : ""
            }
            </datalist>
        </div>
        <div style="display: grid; grid-template-columns: 1fr auto; gap: 10px; margin-bottom: 15px;">
            <div>
                <label style="font-size: 13px; font-weight: bold; color: #495057; display: block; margin-bottom: 5px;">📦 Code article</label>
                <input
                id="codeCommandeRCLP"
                type="text"
                inputmode="numeric"
                placeholder="Code direct"
                onkeydown="if(event.key==='Enter'){ rechercherCodeCommandeRCLP(); }"
                style="width: 100%; padding: 10px; font-size: 16px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box;">
            </div>
            <div style="display: flex; align-items: flex-end;">
                <button
                onclick="rechercherCodeCommandeRCLP()"
                style="height: 44px; padding: 0 15px; background: #0d6efd; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">
                ➡️ Aller
                </button>
            </div>
        </div>
        <div style="margin-bottom: 20px;">
            <input
            id="rechercheCommandeRCLP"
            placeholder="🔍 Rechercher par article, code ou code fournisseur"
            oninput="chargerArticlesCommandeRCLP()"
            style="width: 100%; padding: 10px; font-size: 16px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box;">
        </div>
        <div style="background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 10px; padding: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <span style="font-size: 14px; color: #666; display: block;">Total estimé</span>
                <span id="totalCommandeRCLP" style="font-size: 20px; font-weight: bold; color: #198754;">${totalInitial.toFixed(2)} €</span>
            </div>
            <button
            onclick="enregistrerCommandeRCLP()"
            style="background: #198754; color: white; border: none; padding: 12px 20px; font-weight: bold; font-size: 15px; border-radius: 8px; cursor: pointer;">
                ✅ Enregistrer
            </button>
        </div>
        <div id="contenuCommandeRCLP"></div>
    </div>
    `;
    chargerArticlesCommandeRCLP();
}

function rechercherCodeCommandeRCLP(){
    const code = document.getElementById("codeCommandeRCLP")?.value || "";
    if(code === "") return;

    const carte = document.getElementById("article_" + code);
    if(!carte){
        alert("Article introuvable");
        return;
    }
    carte.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
    carte.style.background = "#fff3cd";
    setTimeout(() => {
        carte.style.background = commandeRCLPArticles[code] ? "#f4fbf7" : "#fff";
    }, 2000);
    const destination = document.getElementById("destination_" + code);
    if(destination){
        destination.focus();
    }
}

function listeCommandesRCLP(){
    let html = `
    <div class="card" style="border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); padding: 20px; background: #fff;">
        <div style="margin-bottom: 15px;">
            <button onclick="ouvrirCommandeRCLP()" style="padding: 6px 14px; font-weight: bold; border-radius: 6px; cursor: pointer; border: 1px solid #ccc; background: #f8f9fa;">
                ⬅ Retour
            </button>
        </div>
        <h2 style="margin-top: 0; color: #333; font-size: 20px;">📋 Commandes en attente</h2>
        <br>
    `;
    const commandesEnAttente = commandesRCLP.filter(c => c.statut === "EN ATTENTE");
    if(commandesEnAttente.length === 0){
        html += `
        <div style="text-align: center; padding: 40px; color: #666; background: #f8f9fa; border-radius: 8px;">
            <p style="margin: 0; font-size: 15px;">Aucune commande en attente.</p>
        </div>
        `;
    } else {
        commandesEnAttente.slice().reverse().forEach(cmd => {
            html += `
            <div style="border: 1px solid #e9ecef; border-radius: 10px; padding: 15px; margin-bottom: 15px; background: #fcfcfc; box-shadow: 0 2px 6px rgba(0,0,0,0.04);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                    <div>
                        <h4 style="margin: 0 0 5px 0; font-size: 16px; color: #333;">🚚 ${cmd.fournisseur}</h4>
                        <span style="font-size: 12px; color: #666;">📅 ${cmd.date}</span>
                    </div>
                    <span style="background: #fff3cd; color: #856404; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: bold;">
                        📌 ${cmd.statut}
                    </span>
                </div>
                <div style="display: flex; gap: 15px; margin-bottom: 15px; font-size: 14px;">
                    <span style="background: #e7f1ff; color: #0d6efd; padding: 4px 8px; border-radius: 6px; font-weight: bold;">
                        💰 ${Number(cmd.montantTotal || 0).toFixed(2)} €
                    </span>
                    <span style="background: #f1f3f5; color: #495057; padding: 4px 8px; border-radius: 6px; font-weight: bold;">
                        📦 ${cmd.articles.length} article(s)
                    </span>
                </div>
                <button
                onclick="ouvrirDetailCommandeRCLP('${cmd.id}')"
                style="width: 100%; background: #0d6efd; color: white; border: none; padding: 10px; font-weight: bold; border-radius: 6px; cursor: pointer;">
                    👁️ Ouvrir la commande
                </button>
            </div>
            `;
        });
    }
    html += `</div>`;
    document.getElementById("cards").innerHTML = html;
}

function chargerArticlesCommandeRCLP(){
    const fournisseur = document.getElementById("fournisseurCommandeRCLP")?.value || "";
    const recherche = document.getElementById("rechercheCommandeRCLP")?.value?.toLowerCase() || "";
    let html = "";

    let catArticles = typeof catalogueArticles !== 'undefined' ? catalogueArticles : {};
    if(Object.keys(catArticles).length === 0){
        try {
            const inventaireStock = JSON.parse(localStorage.getItem("inventaireRCLP")) || {};
            Object.keys(inventaireStock).forEach(onglet => {
                inventaireStock[onglet].forEach(p => {
                    catArticles[p.code] = {
                        article: p.article,
                        codeFournisseur: p.codeFournisseur || "",
                        fournisseur: p.fournisseur || "",
                        prix: p.prix || 0,
                        colisage: p.colisage || 1
                    };
                });
            });
        } catch(e) {}
    }

    if(Object.keys(catArticles).length === 0){
        const contenu = document.getElementById("contenuCommandeRCLP");
        if(contenu) contenu.innerHTML = `<div style="text-align: center; padding: 20px; color: #666;">Aucun article disponible. Veuillez d'abord importer votre inventaire.</div>`;
        return;
    }

    Object.keys(catArticles).forEach(code => {
        const article = catArticles[code];

        if(fournisseur !== "" && String(article.fournisseur || "") !== fournisseur){
            return;
        }
        const match =
            String(article.article || "").toLowerCase().includes(recherche) ||
            String(code || "").toLowerCase().includes(recherche) ||
            String(article.codeFournisseur || "").toLowerCase().includes(recherche);
        if(recherche !== "" && !match){
            return;
        }

        const caveMemo = (typeof memoCaves !== 'undefined' ? memoCaves[code] : null) || destinationDefautRCLP;
        const dejaAjoute = Boolean(commandeRCLPArticles[code]);
        const courant = commandeRCLPCourante[code] || {};
        const cartonsVal = courant.cartons ?? 0;
        const piecesVal = courant.pieces ?? 0;
        const colisage = Number(article.colisage) || 1;

        const prixCatalogue = Number(article.prix) || 0;
        const prixActuel = courant.prixModifie
            ? Number(courant.prix || 0)
            : (dejaAjoute ? Number(commandeRCLPArticles[code].prix || prixCatalogue) : prixCatalogue);

        const prixPaquetActuel = prixActuel * colisage;
        const totalPcs = (cartonsVal * colisage) + piecesVal;
        const sousTotal = (totalPcs * prixActuel).toFixed(2);
        const nomEscaped = String(article.article || "").replace(/'/g, "\\'");

        html += `
        <div
        id="article_${code}"
        class="card"
        style="
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.06);
            padding: 15px;
            margin-bottom: 15px;
            background: ${dejaAjoute ? '#f4fbf7' : '#fff'};
            border: ${dejaAjoute ? '2px solid #198754' : '1px solid #e9ecef'};
            transition: all 0.2s ease;
        ">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 10px;">
                <div>
                    <h3 style="margin: 0 0 6px 0; font-size: 16px; color: #333;">${article.article}</h3>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                        <span style="background: #f1f3f5; padding: 3px 8px; border-radius: 5px; font-size: 12px; color: #495057; font-weight: 600;">
                            Code : ${code}
                        </span>
                        <span style="background: #f1f3f5; padding: 3px 8px; border-radius: 5px; font-size: 12px; color: #495057;">
                            Réf. fourn. : ${article.codeFournisseur || "-"}
                        </span>
                    </div>
                </div>
                <span style="background: #e7f1ff; color: #0d6efd; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: bold; white-space: nowrap;">
                    🏢 ${article.fournisseur || "-"}
                </span>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
                <span style="background: #e2f0d9; color: #2b542c; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: bold;">
                    💶 Prix pièce : ${prixActuel.toFixed(2)} €
                </span>
                <span style="background: #e2f0d9; color: #2b542c; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: bold;">
                    📦 Prix paquet (${colisage}) : ${prixPaquetActuel.toFixed(2)} €
                </span>
                <span style="background: #fff3cd; color: #856404; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: bold;">
                    📦 Colisage : ${colisage}
                </span>
            </div>
            <hr style="border: none; border-top: 1px solid #eee; margin: 12px 0;">
            <div style="margin-bottom: 12px;">
                <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">
                    📍 Stock destination
                </label>
                <select
                id="destination_${code}"
                style="width: 100%; padding: 9px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; background: #fff; box-sizing: border-box;"
                onchange="
                    destinationDefautRCLP=this.value;
                    localStorage.setItem('destinationDefautRCLP', this.value);
                    document.getElementById('cartons_${code}').focus();
                "
                onkeydown="
                    if(event.key==='Enter'){
                        event.preventDefault();
                        document.getElementById('cartons_${code}').focus();
                    }
                ">
                    <option ${caveMemo==="RCLP SOFT" ? "selected" : ""}>RCLP SOFT</option>
                    <option ${caveMemo==="RCLP VIN" ? "selected" : ""}>RCLP VIN</option>
                    <option ${caveMemo==="RCLP ALCOOL" ? "selected" : ""}>RCLP ALCOOL</option>
                </select>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
                <div>
                    <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">📦 Cartons / Paquets</label>
                    <input
                    type="number"
                    id="cartons_${code}"
                    style="width: 100%; padding: 8px; font-size: 16px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box; text-align: center;"
                    onkeydown="
                        if(event.key==='Enter'){
                            event.preventDefault();
                            document.getElementById('pieces_${code}').focus();
                        }
                    "
                    value="${cartonsVal ? cartonsVal : ''}"
                    oninput="calculCommandeRCLP('${code}', ${colisage})">
                </div>
                <div>
                    <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">🍾 Pièces</label>
                    <input
                    type="number"
                    id="pieces_${code}"
                    style="width: 100%; padding: 8px; font-size: 16px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box; text-align: center;"
                    onkeydown="
                        if(event.key==='Enter'){
                            event.preventDefault();
                            validerArticleCommandeRCLP('${code}', '${nomEscaped}', ${colisage});
                        }
                    "
                    value="${piecesVal ? piecesVal : ''}"
                    oninput="calculCommandeRCLP('${code}', ${colisage})">
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
                <div>
                    <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">💶 Prix pièce (€)</label>
                    <input
                    type="number"
                    step="0.01"
                    min="0"
                    id="prixPiece_${code}"
                    style="width: 100%; padding: 8px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box; text-align: right;"
                    value="${prixActuel.toFixed(2)}"
                    oninput="majPrixDepuisPieceRCLP('${code}', ${colisage})">
                </div>
                <div>
                    <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">📦 Prix paquet (€)</label>
                    <input
                    type="number"
                    step="0.01"
                    min="0"
                    id="prixPaquet_${code}"
                    style="width: 100%; padding: 8px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box; text-align: right;"
                    value="${prixPaquetActuel.toFixed(2)}"
                    oninput="majPrixDepuisPaquetRCLP('${code}', ${colisage})">
                </div>
            </div>

            <div id="total_${code}" style="background: #f8f9fa; padding: 8px 12px; border-radius: 6px; text-align: right; font-weight: bold; color: #333; font-size: 14px; margin-bottom: 12px;">
                ${totalPcs} pièce(s) - ${sousTotal} €
            </div>
            <button
            onclick="validerArticleCommandeRCLP('${code}', '${nomEscaped}', ${colisage})"
            style="width: 100%; background: #198754; color: white; border: none; padding: 11px; font-weight: bold; font-size: 15px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
                ✅ OK
            </button>
        </div>
        `;
    });
    document.getElementById("contenuCommandeRCLP").innerHTML = html;
}

function majPrixDepuisPieceRCLP(code, colisage){
    const col = Number(colisage) || 1;
    const prixPiece = Math.max(0, Number(document.getElementById("prixPiece_" + code)?.value || 0));
    const prixPaquet = prixPiece * col;

    const champPaquet = document.getElementById("prixPaquet_" + code);
    if(champPaquet && document.activeElement !== champPaquet){
        champPaquet.value = prixPaquet.toFixed(2);
    }

    commandeRCLPCourante[code] = {
        ...(commandeRCLPCourante[code] || {}),
        prix: prixPiece,
        prixModifie: true
    };
    calculCommandeRCLP(code, col);
}

function majPrixDepuisPaquetRCLP(code, colisage){
    const col = Number(colisage) || 1;
    const prixPaquet = Math.max(0, Number(document.getElementById("prixPaquet_" + code)?.value || 0));
    const prixPiece = prixPaquet / col;

    const champPiece = document.getElementById("prixPiece_" + code);
    if(champPiece && document.activeElement !== champPiece){
        champPiece.value = prixPiece.toFixed(2);
    }

    commandeRCLPCourante[code] = {
        ...(commandeRCLPCourante[code] || {}),
        prix: prixPiece,
        prixModifie: true
    };
    calculCommandeRCLP(code, col);
}

function calculCommandeRCLP(code, colisage){
    const col = Number(colisage) || 1;
    const cartons = Number(document.getElementById("cartons_" + code)?.value || 0);
    const pieces = Number(document.getElementById("pieces_" + code)?.value || 0);
    const prix = Math.max(0, Number(document.getElementById("prixPiece_" + code)?.value || 0));

    commandeRCLPCourante[code] = {
        ...(commandeRCLPCourante[code] || {}),
        cartons: cartons,
        pieces: pieces,
        prix: prix,
        prixModifie: true
    };

    const totalPieces = (cartons * col) + pieces;
    const montant = totalPieces * prix;
    const zone = document.getElementById("total_" + code);

    if(zone){
        zone.innerHTML = totalPieces + " pièce(s) - " + montant.toFixed(2) + " €";
    }
}

function validerArticleCommandeRCLP(code, articleNom, colisage){
    const col = Number(colisage) || 1;
    const cartons = Number(document.getElementById("cartons_" + code)?.value || 0);
    const pieces = Number(document.getElementById("pieces_" + code)?.value || 0);
    const prix = Math.max(0, Number(document.getElementById("prixPiece_" + code)?.value || 0));
    const destination = document.getElementById("destination_" + code)?.value || "";

    destinationDefautRCLP = destination;
    localStorage.setItem("destinationDefautRCLP", destination);

    if(typeof memoCaves !== 'undefined') memoCaves[code] = destination;

    if(cartons <= 0 && pieces <= 0){
        delete commandeRCLPArticles[code];
        delete commandeRCLPCourante[code];
        const totalCommande = Object.values(commandeRCLPArticles).reduce((total, a) => total + Number(a.montant || 0), 0);
        const zoneTotal = document.getElementById("totalCommandeRCLP");
        if(zoneTotal) zoneTotal.innerHTML = totalCommande.toFixed(2) + " €";
        alert("Aucune quantité saisie");
        return;
    }

    const totalPieces = (cartons * col) + pieces;
    const montant = totalPieces * prix;

    commandeRCLPArticles[code] = {
        code: code,
        article: articleNom,
        codeFournisseur: (typeof catalogueArticles !== 'undefined' && catalogueArticles[code]?.codeFournisseur) || "",
        cartons: cartons,
        pieces: pieces,
        colisage: col,
        totalPieces: totalPieces,
        prix: prix,
        montant: montant,
        destination: destination
    };

    commandeRCLPCourante[code] = {
        cartons: cartons,
        pieces: pieces,
        prix: prix,
        prixModifie: true
    };

    const totalCommande = Object.values(commandeRCLPArticles).reduce((total, a) => total + Number(a.montant || 0), 0);
    const zoneTotal = document.getElementById("totalCommandeRCLP");
    if(zoneTotal){
        zoneTotal.innerHTML = totalCommande.toFixed(2) + " €";
    }

    const carte = document.getElementById("article_" + code);
    if(carte){
        carte.style.background = "#f4fbf7";
        carte.style.border = "2px solid #198754";
    }

    const champCode = document.getElementById("codeCommandeRCLP");
    if(champCode){
        champCode.focus();
        champCode.select();
    }

    alert(articleNom + " ajouté à la commande ✅");
}

function enregistrerCommandeRCLP(){
    const fournisseur = document.getElementById("fournisseurCommandeRCLP")?.value || "";
    if(fournisseur === ""){
        alert("Choisissez un fournisseur");
        return;
    }
    const articlesCommande = Object.values(commandeRCLPArticles);
    if(articlesCommande.length === 0){
        alert("Aucun article validé");
        return;
    }
    const montantTotal = articlesCommande.reduce((total, a) => total + Number(a.montant || 0), 0);
    
    commandesRCLP.push({
        id: crypto.randomUUID(),
        fournisseur: fournisseur,
        date: new Date().toLocaleString(),
        statut: "EN ATTENTE",
        montantTotal: montantTotal,
        articles: articlesCommande
    });
    
    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    commandeRCLPArticles = {};
    commandeRCLPCourante = {};
    alert("Commande enregistrée ✅");
    listeCommandesRCLP();
}

function ouvrirDetailCommandeRCLP(id){
    const commande = commandesRCLP.find(c => c.id === id);
    if(!commande) return;
    let html = `
    <div class="card" style="border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); padding: 20px; background: #fff;">
        <div style="margin-bottom: 15px;">
            <button onclick="${commande.statut === 'EN ATTENTE' ? 'listeCommandesRCLP()' : 'listeCommandesReceptionneesRCLP()'}" style="padding: 6px 14px; font-weight: bold; border-radius: 6px; cursor: pointer; border: 1px solid #ccc; background: #f8f9fa;">
                ⬅ Retour
            </button>
        </div>
        <h2 style="margin-top: 0; color: #333; font-size: 20px;">🚚 ${commande.fournisseur}</h2>
        <div style="font-size: 14px; color: #666; margin-bottom: 15px;">
            📅 ${commande.date}
            ${commande.dateReception ? `<br>🚚 Réception : ${commande.dateReception}` : ""}
            ${commande.dateFacture ? `<br>🧾 Facture : ${commande.dateFacture}` : ""}
            <br>📌 Statut : <b>${commande.statut}</b>
        </div>
        ${commande.statut === "RECEPTIONNEE" ? `
        <div style="background: #f8f9fa; padding: 10px 15px; border-radius: 8px; margin-bottom: 15px;">
            <label style="display: flex; align-items: center; gap: 8px; font-weight: 500; font-size: 14px; cursor: pointer;">
                <input
                type="checkbox"
                id="factureRecueRCLP_${commande.id}"
                ${commande.factureRecue ? "checked" : ""}
                onchange="majFactureRecueRCLP('${commande.id}')"
                style="width: 16px; height: 16px; cursor: pointer;">
                🧾 Facture reçue
            </label>
        </div>
        ` : ""}
    </div>
    `;
    commande.articles.forEach(article => {
        html += `
        <div
        id="article_${article.code}"
        class="card"
        style="border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); padding: 15px; margin-bottom: 15px; background: #fff;">
            <h4 style="margin: 0 0 5px 0; font-size: 16px; color: #333;">${article.article}</h4>
            <span style="background: #f1f3f5; padding: 2px 8px; border-radius: 4px; font-size: 12px; color: #555; font-weight: 500;">
                Code : ${article.code}
            </span>
            <br><br>
            <div style="display: flex; flex-direction: column; gap: 12px;">
                <div>
                    <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">Code fournisseur</label>
                    <input
                    type="text"
                    id="codeFournisseur_${commande.id}_${article.code}"
                    value="${article.codeFournisseur || ""}"
                    style="width: 100%; padding: 8px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box;">
                </div>
                <div>
                    <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">Destination</label>
                    <select
                    id="destination_${commande.id}_${article.code}"
                    style="width: 100%; padding: 8px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; background: white; box-sizing: border-box;">
                        <option ${article.destination==="RCLP SOFT" ? "selected" : ""}>RCLP SOFT</option>
                        <option ${article.destination==="RCLP VIN" ? "selected" : ""}>RCLP VIN</option>
                        <option ${article.destination==="RCLP ALCOOL" ? "selected" : ""}>RCLP ALCOOL</option>
                        <option ${article.destination==="HDLP SOFT" ? "selected" : ""}>HDLP SOFT</option>
                        <option ${article.destination==="HDLP BAR" ? "selected" : ""}>HDLP BAR</option>
                        <option ${article.destination==="HDLP MINI BAR" ? "selected" : ""}>HDLP MINI BAR</option>
                        <option ${article.destination==="HDLP SEMINAIRE" ? "selected" : ""}>HDLP SEMINAIRE</option>
                    </select>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div>
                        <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">Cartons</label>
                        <input
                        type="number"
                        id="cartons_${commande.id}_${article.code}"
                        value="${article.cartons}"
                        oninput="recalculerDetailCommandeRCLP('${commande.id}', '${article.code}', ${article.colisage})"
                        style="width: 100%; padding: 8px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box; text-align: center;">
                    </div>
                    <div>
                        <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">Pièces</label>
                        <input
                        type="number"
                        id="pieces_${commande.id}_${article.code}"
                        value="${article.pieces}"
                        oninput="recalculerDetailCommandeRCLP('${commande.id}', '${article.code}', ${article.colisage})"
                        style="width: 100%; padding: 8px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box; text-align: center;">
                    </div>
                </div>
                <div style="background: #f8f9fa; padding: 8px 12px; border-radius: 6px; font-size: 14px;">
                    Total : <span id="totalDetail_${article.code}" style="font-weight: bold;">${article.totalPieces}</span> pièce(s)
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div>
                        <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">Prix réception (€)</label>
                        <input
                        type="number"
                        step="0.01"
                        id="prixReception_${commande.id}_${article.code}"
                        value="${article.prix}"
                        oninput="majMontantReceptionRCLP('${commande.id}', '${article.code}')"
                        style="width: 100%; padding: 8px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box;">
                    </div>
                    <div>
                        <label style="font-size: 13px; font-weight: 600; color: #495057; display: block; margin-bottom: 4px;">Montant total (€)</label>
                        <input
                        type="number"
                        step="0.01"
                        id="montantReception_${commande.id}_${article.code}"
                        value="${Number(article.montant || 0).toFixed(2)}"
                        oninput="majPrixReceptionRCLP('${commande.id}', '${article.code}', ${article.totalPieces})"
                        style="width: 100%; padding: 8px; font-size: 15px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box;">
                    </div>
                </div>
            </div>
            <br>
            <button
            style="width: 100%; background: #dc3545; color: white; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer;"
            onclick="supprimerLigneCommandeRCLP('${commande.id}', '${article.code}')">
                🗑️ Supprimer la ligne
            </button>
        </div>
        `;
    });
    html += `
    <div class="card" style="border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); padding: 20px; background: #fff;">
        <div style="font-size: 16px; margin-bottom: 15px;">
            Total commande : <b style="color: #198754;">${Number(commande.montantTotal || 0).toFixed(2)} €</b>
        </div>
        <button
        style="width: 100%; background: #0d6efd; color: white; border: none; padding: 11px; border-radius: 6px; font-weight: bold; cursor: pointer;"
        onclick="ajouterProduitCommandeRCLP('${commande.id}')">
            ➕ Ajouter un produit
        </button>
    </div>
    `;
    if(commande.statut === "EN ATTENTE"){
        html += `
        <div class="card" style="border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); padding: 20px; background: #fff; display: flex; flex-direction: column; gap: 10px;">
            <button onclick="sauvegarderCommandeRCLP('${commande.id}')" style="width: 100%; background: #6c757d; color: white; border: none; padding: 11px; border-radius: 6px; font-weight: bold; cursor: pointer;">
                💾 Sauvegarder
            </button>
            <button style="width: 100%; background: #28a745; color: white; border: none; padding: 11px; border-radius: 6px; font-weight: bold; cursor: pointer;" onclick="receptionnerCommandeRCLP('${commande.id}')">
                ✅ Réceptionner
            </button>
            <button style="width: 100%; background: #dc3545; color: white; border: none; padding: 11px; border-radius: 6px; font-weight: bold; cursor: pointer;" onclick="supprimerCommandeRCLP('${commande.id}')">
                🗑️ Supprimer la commande
            </button>
        </div>
        `;
    } else {
        html += `
        <div class="card" style="border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); padding: 20px; background: #fff; display: flex; flex-direction: column; gap: 10px;">
            <button style="width: 100%; background: #ffc107; color: black; border: none; padding: 11px; border-radius: 6px; font-weight: bold; cursor: pointer;" onclick="mettreAJourFactureRCLP('${commande.id}')">
                💰 Mettre à jour avec la facture
            </button>
            <button style="width: 100%; background: #dc3545; color: white; border: none; padding: 11px; border-radius: 6px; font-weight: bold; cursor: pointer;" onclick="supprimerCommandeReceptionneeRCLP('${commande.id}')">
                ↩️ Annuler la réception
            </button>
            <button onclick="sauvegarderCommandeRCLP('${commande.id}')" style="width: 100%; background: #6c757d; color: white; border: none; padding: 11px; border-radius: 6px; font-weight: bold; cursor: pointer;">
                💾 Sauvegarder les modifications
            </button>
        </div>
        `;
    }
    document.getElementById("cards").innerHTML = html;
}

function ajouterProduitCommandeRCLP(commandeId){
    const commande = commandesRCLP.find(c => c.id === commandeId);
    if(!commande) return;
    const recherche = prompt("Code ou nom de l'article");
    if(!recherche) return;
    
    const articleTrouveEntry = Object.entries(catalogueArticles).find(([code, a]) =>
        String(a.article || "").toLowerCase().includes(recherche.toLowerCase()) ||
        String(code || "").toLowerCase().includes(recherche.toLowerCase())
    );
    if(!articleTrouveEntry){
        alert("Article introuvable");
        return;
    }
    const [code, articleTrouve] = articleTrouveEntry;
    const colisage = Number(articleTrouve.colisage) || 1;
    const prix = Number(articleTrouve.prix) || 0;

    const existant = commande.articles.find(a => String(a.code) === String(code));
    if(existant){
        existant.pieces = Number(existant.pieces || 0) + 1;
        existant.totalPieces = (Number(existant.cartons || 0) * colisage) + existant.pieces;
        existant.montant = existant.totalPieces * Number(existant.prix || prix);
    } else {
        commande.articles.push({
            code: code,
            article: articleTrouve.article,
            codeFournisseur: articleTrouve.codeFournisseur || "",
            cartons: 0,
            pieces: 1,
            colisage: colisage,
            totalPieces: 1,
            prix: prix,
            montant: prix,
            destination: destinationDefautRCLP
        });
    }

    commande.montantTotal = commande.articles.reduce((t, a) => t + Number(a.montant || 0), 0);
    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    ouvrirDetailCommandeRCLP(commandeId);
}
function recalculerDetailCommandeRCLP(commandeId, code, colisage) {
    const col = Number(colisage) || 1;
    const cartons = Math.max(0, Number(document.getElementById(`cartons_${commandeId}_${code}`)?.value || 0));
    const pieces = Math.max(0, Number(document.getElementById(`pieces_${commandeId}_${code}`)?.value || 0));
    const totalPieces = (cartons * col) + pieces;

    const zoneTotal = document.getElementById(`totalDetail_${code}`);
    if (zoneTotal) {
        zoneTotal.textContent = totalPieces;
    }

    majMontantReceptionRCLP(commandeId, code, totalPieces);
}

function majMontantReceptionRCLP(commandeId, code, totalPiecesForce = null) {
    let totalPieces = totalPiecesForce;
    if (totalPieces === null) {
        const zoneTotal = document.getElementById(`totalDetail_${code}`);
        totalPieces = Number(zoneTotal?.textContent || 0);
    }
    const prix = Math.max(0, Number(document.getElementById(`prixReception_${commandeId}_${code}`)?.value || 0));
    const champMontant = document.getElementById(`montantReception_${commandeId}_${code}`);
    if (champMontant) {
        champMontant.value = (totalPieces * prix).toFixed(2);
    }
}

function majPrixReceptionRCLP(commandeId, code, totalPiecesInit) {
    const zoneTotal = document.getElementById(`totalDetail_${code}`);
    const totalPieces = zoneTotal ? Number(zoneTotal.textContent || 0) : Number(totalPiecesInit || 0);
    const montant = Math.max(0, Number(document.getElementById(`montantReception_${commandeId}_${code}`)?.value || 0));
    const champPrix = document.getElementById(`prixReception_${commandeId}_${code}`);
    if (champPrix && totalPieces > 0) {
        champPrix.value = (montant / totalPieces).toFixed(4);
    }
}

function lireArticlesModifiesDetailRCLP(commande) {
    return commande.articles.map(article => {
        const code = article.code;
        const col = Number(article.colisage) || 1;
        const codeFournisseur = document.getElementById(`codeFournisseur_${commande.id}_${code}`)?.value ?? (article.codeFournisseur || "");
        const destination = document.getElementById(`destination_${commande.id}_${code}`)?.value ?? (article.destination || destinationDefautRCLP);
        const cartons = Math.max(0, Number(document.getElementById(`cartons_${commande.id}_${code}`)?.value ?? article.cartons ?? 0));
        const pieces = Math.max(0, Number(document.getElementById(`pieces_${commande.id}_${code}`)?.value ?? article.pieces ?? 0));
        const totalPieces = (cartons * col) + pieces;
        const prix = Math.max(0, Number(document.getElementById(`prixReception_${commande.id}_${code}`)?.value ?? article.prix ?? 0));
        const champMontant = document.getElementById(`montantReception_${commande.id}_${code}`);
        const montant = champMontant !== null
            ? Math.max(0, Number(champMontant.value || 0))
            : totalPieces * prix;

        return {
            ...article,
            codeFournisseur,
            destination,
            cartons,
            pieces,
            colisage: col,
            totalPieces,
            prix,
            montant
        };
    });
}

function sauvegarderCommandeRCLP(id) {
    const index = commandesRCLP.findIndex(c => c.id === id);
    if (index === -1) return;

    const articlesMaj = lireArticlesModifiesDetailRCLP(commandesRCLP[index]);
    const montantTotal = articlesMaj.reduce((sum, a) => sum + Number(a.montant || 0), 0);

    commandesRCLP[index] = {
        ...commandesRCLP[index],
        articles: articlesMaj,
        montantTotal
    };

    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    alert("Commande sauvegardée ✅");
    ouvrirDetailCommandeRCLP(id);
}

function receptionnerCommandeRCLP(id) {
    const index = commandesRCLP.findIndex(c => c.id === id);
    if (index === -1) return;

    const articlesMaj = lireArticlesModifiesDetailRCLP(commandesRCLP[index]);
    const montantTotal = articlesMaj.reduce((sum, a) => sum + Number(a.montant || 0), 0);
    const historiqueGlobal = JSON.parse(localStorage.getItem("mouvements")) || [];

    articlesMaj.forEach(art => {
        const cave = String(art.destination || "").trim();
        const code = String(art.code || "").trim();
        const qteRecue = Number(art.totalPieces || 0);

        if (!cave || !code || qteRecue <= 0) return;

        if (typeof stockParCave !== "undefined") {
            if (!stockParCave[cave]) stockParCave[cave] = {};
            const stockActuel = Number(stockParCave[cave][code] || 0);
            stockParCave[cave][code] = stockActuel + qteRecue;
        }

        historiqueGlobal.push({
            date: new Date().toISOString(),
            code: code,
            article: art.article,
            cave: cave,
            type: "ENTREE",
            quantite: qteRecue,
            origine: "RECEPTION RCLP"
        });
    });

    if (typeof save === "function") {
        save();
    }
    localStorage.setItem("mouvements", JSON.stringify(historiqueGlobal));

    commandesRCLP[index] = {
        ...commandesRCLP[index],
        articles: articlesMaj,
        montantTotal,
        statut: "RECEPTIONNEE",
        dateReception: new Date().toLocaleString()
    };
    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    alert("Commande réceptionnée ✅");
    listeCommandesReceptionneesRCLP();
}

function supprimerCommandeReceptionneeRCLP(id) {
    const index = commandesRCLP.findIndex(c => c.id === id);
    if (index === -1) return;
    if (!confirm("Annuler la réception et remettre la commande en attente ?")) return;

    const commande = commandesRCLP[index];

    if (typeof stockParCave !== "undefined") {
        (commande.articles || []).forEach(art => {
            const cave = String(art.destination || "").trim();
            const code = String(art.code || "").trim();
            const qte = Number(art.totalPieces || 0);
            if (!cave || !code || qte <= 0) return;

            if (stockParCave[cave]) {
                const nouveauStock = Math.max(0, Number(stockParCave[cave][code] || 0) - qte);
                if (nouveauStock === 0) {
                    delete stockParCave[cave][code];
                } else {
                    stockParCave[cave][code] = nouveauStock;
                }
            }
        });
        if (typeof save === "function") {
            save();
        }
    }

    commandesRCLP[index] = {
        ...commande,
        statut: "EN ATTENTE"
    };
    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    alert("Réception annulée ✅");
    listeCommandesRCLP();
}

function supprimerLigneCommandeRCLP(commandeId, code) {
    const commande = commandesRCLP.find(c => c.id === commandeId);
    if (!commande) return;

    commande.articles = commande.articles.filter(a => String(a.code) !== String(code));
    commande.montantTotal = commande.articles.reduce((sum, a) => sum + Number(a.montant || 0), 0);
    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    ouvrirDetailCommandeRCLP(commandeId);
}

function supprimerCommandeRCLP(id) {
    if (!confirm("Supprimer cette commande ?")) return;
    commandesRCLP = commandesRCLP.filter(c => c.id !== id);
    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    listeCommandesRCLP();
}

function mettreAJourFactureRCLP(id) {
    const index = commandesRCLP.findIndex(c => c.id === id);
    if (index === -1) return;

    const articlesMaj = lireArticlesModifiesDetailRCLP(commandesRCLP[index]);
    const montantTotal = articlesMaj.reduce((sum, a) => sum + Number(a.montant || 0), 0);

    commandesRCLP[index] = {
        ...commandesRCLP[index],
        articles: articlesMaj,
        montantTotal,
        factureRecue: true,
        dateFacture: new Date().toLocaleString()
    };

    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    alert("Facture mise à jour ✅");
    ouvrirDetailCommandeRCLP(id);
}

function supprimerCommandeReceptionneeRCLP(id) {
    const index = commandesRCLP.findIndex(c => c.id === id);
    if (index === -1) return;
    if (!confirm("Annuler la réception et remettre la commande en attente ?")) return;

    const commande = commandesRCLP[index];
    try {
        const inventaireStock = JSON.parse(localStorage.getItem("inventaireRCLP"));
        if (inventaireStock && typeof inventaireStock === "object") {
            (commande.articles || []).forEach(art => {
                const dest = art.destination;
                if (dest && Array.isArray(inventaireStock[dest])) {
                    const ligneStock = inventaireStock[dest].find(p => String(p.code) === String(art.code));
                    if (ligneStock) {
                        ligneStock.stock = Math.max(0, (Number(ligneStock.stock) || 0) - Number(art.totalPieces || 0));
                    }
                }
            });
            localStorage.setItem("inventaireRCLP", JSON.stringify(inventaireStock));
        }
    } catch (e) {}

    commandesRCLP[index] = {
        ...commande,
        statut: "EN ATTENTE"
    };

    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
    alert("Réception annulée ✅");
    listeCommandesRCLP();
}

function majFactureRecueRCLP(id) {
    const commande = commandesRCLP.find(c => c.id === id);
    if (!commande) return;
    const caseCochée = document.getElementById(`factureRecueRCLP_${id}`)?.checked || false;
    commande.factureRecue = caseCochée;
    if (caseCochée && !commande.dateFacture) {
        commande.dateFacture = new Date().toLocaleString();
    }
    localStorage.setItem("commandesRCLP", JSON.stringify(commandesRCLP));
}
function filtrerCommandesReceptionneesRCLP() {
    filtreFactureRecueRCLP = Boolean(document.getElementById("filtreFactureRecueRCLP")?.checked);
    filtreSansFactureRCLP = Boolean(document.getElementById("filtreSansFactureRCLP")?.checked);
    listeCommandesReceptionneesRCLP();
}

function listeCommandesReceptionneesRCLP() {
    let receptionnees = commandesRCLP.filter(c => c.statut === "RECEPTIONNEE");

    if (filtreFactureRecueRCLP && !filtreSansFactureRCLP) {
        receptionnees = receptionnees.filter(c => Boolean(c.factureRecue));
    } else if (filtreSansFactureRCLP && !filtreFactureRecueRCLP) {
        receptionnees = receptionnees.filter(c => !c.factureRecue);
    } else if (filtreFactureRecueRCLP && filtreSansFactureRCLP) {
        receptionnees = [];
    }

    let html = `
    <div class="card" style="border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); padding: 20px; background: #fff;">
        <div style="margin-bottom: 15px;">
            <button onclick="ouvrirCommandeRCLP()" style="padding: 6px 14px; font-weight: bold; border-radius: 6px; cursor: pointer; border: 1px solid #ccc; background: #f8f9fa;">
                ⬅ Retour
            </button>
        </div>
        <h2 style="margin-top: 0; color: #333; font-size: 20px;">✅ Commandes réceptionnées</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 15px; background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 12px 15px; margin-bottom: 18px;">
            <label style="display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #333; cursor: pointer; margin: 0;">
                <input
                    type="checkbox"
                    id="filtreFactureRecueRCLP"
                    ${filtreFactureRecueRCLP ? "checked" : ""}
                    onchange="filtrerCommandesReceptionneesRCLP()"
                    style="width: 16px; height: 16px; cursor: pointer;">
                🧾 Factures reçues
            </label>
            <label style="display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #333; cursor: pointer; margin: 0;">
                <input
                    type="checkbox"
                    id="filtreSansFactureRCLP"
                    ${filtreSansFactureRCLP ? "checked" : ""}
                    onchange="filtrerCommandesReceptionneesRCLP()"
                    style="width: 16px; height: 16px; cursor: pointer;">
                ⏳ Facture non reçue
            </label>
        </div>
    `;

    if (receptionnees.length === 0) {
        html += `
        <div style="text-align: center; padding: 40px; color: #666; background: #f8f9fa; border-radius: 8px;">
            <p style="margin: 0; font-size: 15px;">Aucune commande réceptionnée correspondante.</p>
        </div>
        `;
    } else {
        receptionnees.slice().reverse().forEach(cmd => {
            html += `
            <div style="border: 1px solid #e9ecef; border-radius: 10px; padding: 15px; margin-bottom: 15px; background: #fcfcfc; box-shadow: 0 2px 6px rgba(0,0,0,0.04);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                    <div>
                        <h4 style="margin: 0 0 5px 0; font-size: 16px; color: #333;">🚚 ${cmd.fournisseur}</h4>
                        <span style="font-size: 12px; color: #666;">📅 ${cmd.dateReception || cmd.date}</span>
                    </div>
                    <span style="background: ${cmd.factureRecue ? '#d4edda' : '#fff3cd'}; color: ${cmd.factureRecue ? '#155724' : '#856404'}; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: bold;">
                        ${cmd.factureRecue ? '🧾 Facture reçue' : '⏳ Sans facture'}
                    </span>
                </div>
                <div style="display: flex; gap: 15px; margin-bottom: 15px; font-size: 14px;">
                    <span style="background: #e7f1ff; color: #0d6efd; padding: 4px 8px; border-radius: 6px; font-weight: bold;">
                        💰 ${Number(cmd.montantTotal || 0).toFixed(2)} €
                    </span>
                    <span style="background: #f1f3f5; color: #495057; padding: 4px 8px; border-radius: 6px; font-weight: bold;">
                        📦 ${cmd.articles.length} article(s)
                    </span>
                </div>
                <button
                onclick="ouvrirDetailCommandeRCLP('${cmd.id}')"
                style="width: 100%; background: #0d6efd; color: white; border: none; padding: 10px; font-weight: bold; border-radius: 6px; cursor: pointer;">
                    👁️ Ouvrir la commande
                </button>
            </div>
            `;
        });
    }

    html += `</div>`;
    document.getElementById("cards").innerHTML = html;
}
