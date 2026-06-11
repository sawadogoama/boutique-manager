let produits = JSON.parse(localStorage.getItem("produits")) || [];
let idEnModification = null;

const formProduit = document.querySelector("#formProduit");
const nom = document.querySelector("#nom");
const prix = document.querySelector("#prix");
const quantite = document.querySelector("#quantite");
const categorie = document.querySelector("#categorie");
const listeProduits = document.querySelector("#listeProduits");
const message = document.querySelector("#message");
const recherche = document.querySelector("#recherche");
const valeurStock = document.querySelector("#valeurStock");
const ruptureStock = document.querySelector("#ruptureStock");
const btnAjouter = document.querySelector("#btnAjouter");

function sauvegarder() {
    localStorage.setItem("produits", JSON.stringify(produits));
}

function afficherProduits(liste = produits) {
    listeProduits.innerHTML = liste.map(p => `
        <tr>
            <td>${p.nom}</td>
            <td>${p.prix} FCFA</td>
            <td>${p.quantite}</td>
            <td>${p.categorie}</td>
            <td>
                <button class="btn-vendre" onclick="vendreProduit(${p.id})">Vendre</button>
                <button class="btn-modifier" onclick="modifierProduit(${p.id})">Modifier</button>
                <button class="btn-supprimer" onclick="supprimerProduit(${p.id})">Supprimer</button>
            </td>
        </tr>
    `).join("");
}

function afficherMessage(texte, couleur) {
    message.textContent = texte;
    message.style.color = couleur;
    setTimeout(() => message.textContent = "", 3000);
}

function mettreAJourStats() {
    const total = produits.reduce((acc, p) => acc + (p.prix * p.quantite), 0);
    valeurStock.textContent = `Valeur totale du stock : ${total} FCFA`;

    const ruptures = produits.filter(p => p.quantite === 0);
    if (ruptures.length > 0) {
        ruptureStock.innerHTML = `<p> Rupture de stock : ${ruptures.map(p => p.nom).join(", ")}</p>`;
    } else {
        ruptureStock.innerHTML = "";
    }
}

function supprimerProduit(id) {
    produits = produits.filter(p => p.id !== id);
    sauvegarder();
    afficherProduits();
    mettreAJourStats();
}

function modifierProduit(id) {
    const produit = produits.find(p => p.id === id);
    if (!produit) return;

    nom.value = produit.nom;
    prix.value = produit.prix;
    quantite.value = produit.quantite;
    categorie.value = produit.categorie;

    idEnModification = id;
    btnAjouter.textContent = "Modifier le produit";
    btnAjouter.style.backgroundColor = "orange";
}

function vendreProduit(id) {
    const produit = produits.find(p => p.id === id);
    if (!produit) return;

    if (produit.quantite === 0) {
        afficherMessage(`"${produit.nom}" est en rupture de stock.`, "red");
        return;
    }

    const qte = Number(prompt(`Quantité à vendre pour "${produit.nom}" (stock actuel : ${produit.quantite}) :`));

    if (isNaN(qte) || qte <= 0) {
        afficherMessage("Quantité invalide.", "red");
        return;
    }

    if (qte > produit.quantite) {
        afficherMessage(`Stock insuffisant. Maximum disponible : ${produit.quantite}.`, "red");
        return;
    }

    produit.quantite -= qte;
    sauvegarder();
    afficherMessage(`Vente enregistrée : ${qte} x "${produit.nom}" pour ${qte * produit.prix} FCFA.`, "green");
    afficherProduits();
    mettreAJourStats();
}

recherche.addEventListener("input", function() {
    const terme = recherche.value.trim().toLowerCase();
    const resultats = produits.filter(p =>
        p.nom.toLowerCase().includes(terme) ||
        p.categorie.toLowerCase().includes(terme)
    );
    afficherProduits(resultats);
});

formProduit.addEventListener("submit", function(event) {
    event.preventDefault();

    const nomVal = nom.value.trim();
    const prixVal = Number(prix.value);
    const quantiteVal = Number(quantite.value);
    const categorieVal = categorie.value.trim();

    if (!nomVal || prixVal <= 0 || quantiteVal < 0 || !categorieVal) {
        afficherMessage("Veuillez remplir tous les champs correctement.", "red");
        return;
    }

    if (idEnModification !== null) {
        produits = produits.map(p =>
            p.id === idEnModification
                ? { ...p, nom: nomVal, prix: prixVal, quantite: quantiteVal, categorie: categorieVal }
                : p
        );
        idEnModification = null;
        btnAjouter.textContent = "Ajouter un produit";
        btnAjouter.style.backgroundColor = "green";
        afficherMessage("Produit modifié avec succès !", "blue");
    } else {
        produits.push({
            id: Date.now(),
            nom: nomVal,
            prix: prixVal,
            quantite: quantiteVal,
            categorie: categorieVal
        });
        afficherMessage("Produit ajouté avec succès !", "green");
    }

    sauvegarder();
    afficherProduits();
    mettreAJourStats();
    formProduit.reset();
});

afficherProduits();
mettreAJourStats();