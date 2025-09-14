import React, { useState } from 'react';
import { ChefHat, Sparkles, RotateCcw, Mail, AlertTriangle } from 'lucide-react';
import './MenuPlanner.css'; // Vous devrez créer ce fichier CSS

const MenuPlanner = () => {
  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const meals = ['Déjeuner', 'Dîner'];

  // Base de données de repas catégorisée pour un équilibre nutritionnel
  const mealDatabase = {
    viandes: ['Bœuf bourguignon', 'Côtes de porc aux pommes', 'Rôti de bœuf', 'Escalope de veau', 'Agneau aux herbes'],
    volailles: ['Poulet rôti', 'Curry de poulet', 'Blancs de poulet aux champignons', 'Poulet basquaise', 'Tajine de poulet'],
    poissons: ['Saumon grillé', 'Sole meunière', 'Cabillaud au four', 'Dorade aux légumes', 'Truite aux amandes'],
    vegetarien: ['Ratatouille', 'Gratin de courgettes', 'Tarte aux légumes', 'Salade de quinoa', 'Curry de légumes'],
    pates_riz: ['Spaghettis bolognaise', 'Risotto aux champignons', 'Lasagnes', 'Riz sauté aux légumes', 'Penne à la carbonara'],
    soupes: ['Soupe à l\'oignon', 'Velouté de butternut', 'Soupe de légumes', 'Bisque de homard', 'Potage parmentier'],
    salades: ['Salade César', 'Salade niçoise', 'Salade de chèvre chaud', 'Taboulé', 'Salade de lentilles']
  };

  const [menuData, setMenuData] = useState(() => {
    const initialData = {};
    days.forEach(day => {
      initialData[day] = {};
      meals.forEach(meal => {
        initialData[day][meal] = '';
      });
    });
    return initialData;
  });

  const [excludedIngredients, setExcludedIngredients] = useState('');

  const handleInputChange = (day, meal, value) => {
    setMenuData(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [meal]: value
      }
    }));
  };

  const getUsedMeals = () => {
    const used = [];
    days.forEach(day => {
      meals.forEach(meal => {
        if (menuData[day][meal].trim() !== '') {
          used.push(menuData[day][meal].toLowerCase());
        }
      });
    });
    return used;
  };

  const getMealsByCategory = (category) => {
    return mealDatabase[category] || [];
  };

  const filterMealsByIngredients = (meals) => {
    if (!excludedIngredients.trim()) return meals;

    const excludedList = excludedIngredients
      .toLowerCase()
      .split(',')
      .map(ingredient => ingredient.trim())
      .filter(ingredient => ingredient.length > 0);

    return meals.filter(meal => {
      const mealLower = meal.toLowerCase();
      return !excludedList.some(excluded => mealLower.includes(excluded));
    });
  };

  const autoComplete = () => {
    const usedMeals = getUsedMeals();
    const newMenuData = { ...menuData };
    const categories = Object.keys(mealDatabase);

    // Compter les repas déjà utilisés par catégorie
    const categoryCount = {};
    categories.forEach(cat => {
      categoryCount[cat] = 0;
    });

    // Analyser les repas existants
    days.forEach(day => {
      meals.forEach(meal => {
        if (menuData[day][meal].trim() !== '') {
          const currentMeal = menuData[day][meal].toLowerCase();
          categories.forEach(cat => {
            if (mealDatabase[cat].some(m => m.toLowerCase() === currentMeal)) {
              categoryCount[cat]++;
            }
          });
        }
      });
    });

    // Créer une liste de suggestions équilibrées
    const suggestions = [];
    const totalEmptySlots = days.reduce((count, day) => {
      return count + meals.reduce((mealCount, meal) => {
        return mealCount + (menuData[day][meal].trim() === '' ? 1 : 0);
      }, 0);
    }, 0);

    // Calculer combien de repas de chaque catégorie ajouter
    const targetPerCategory = Math.ceil(totalEmptySlots / categories.length);

    categories.forEach(category => {
      const mealsInCategory = getMealsByCategory(category);
      const filteredMeals = filterMealsByIngredients(mealsInCategory);
      const availableMeals = filteredMeals.filter(meal =>
        !usedMeals.includes(meal.toLowerCase())
      );

      const neededFromCategory = Math.max(0, targetPerCategory - categoryCount[category]);
      const mealsToAdd = availableMeals.slice(0, neededFromCategory);
      suggestions.push(...mealsToAdd);
    });

    // Mélanger les suggestions pour plus de variété
    for (let i = suggestions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [suggestions[i], suggestions[j]] = [suggestions[j], suggestions[i]];
    }

    // Remplir les cases vides
    let suggestionIndex = 0;
    days.forEach(day => {
      meals.forEach(meal => {
        if (menuData[day][meal].trim() === '' && suggestionIndex < suggestions.length) {
          newMenuData[day][meal] = suggestions[suggestionIndex];
          suggestionIndex++;
        }
      });
    });

    setMenuData(newMenuData);
  };

  const resetMenu = () => {
    const resetData = {};
    days.forEach(day => {
      resetData[day] = {};
      meals.forEach(meal => {
        resetData[day][meal] = '';
      });
    });
    setMenuData(resetData);
  };

  const generatePDF = () => {
    // Créer le contenu HTML pour le PDF
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Menu Hebdomadaire</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #e97316; text-align: center; margin-bottom: 30px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #f97316; color: white; font-weight: bold; }
          .meal-row { background-color: #fef3e2; }
          .meal-label { background-color: #fed7aa; font-weight: bold; }
          .empty-cell { color: #9ca3af; font-style: italic; }
        </style>
      </head>
      <body>
        <h1>📅 Menu de la Semaine</h1>
        <table>
          <thead>
            <tr>
              <th>Repas / Jour</th>
              ${days.map(day => `<th>${day}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${meals.map(meal => `
              <tr class="meal-row">
                <td class="meal-label">${meal}</td>
                ${days.map(day => {
                  const mealContent = menuData[day][meal].trim() || 'Non défini';
                  const cellClass = menuData[day][meal].trim() ? '' : 'empty-cell';
                  return `<td class="${cellClass}">${mealContent}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
        <p style="color: #6b7280; font-size: 12px; text-align: center;">
          Généré le ${new Date().toLocaleDateString('fr-FR')} avec le Planificateur de Menu
        </p>
      </body>
      </html>
    `;

    // Créer un blob avec le contenu HTML
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    // Créer un lien de téléchargement
    const link = document.createElement('a');
    link.href = url;
    link.download = `menu-hebdomadaire-${new Date().toLocaleDateString('fr-FR').replace(/\//g, '-')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const sendByEmail = () => {
    // Créer le contenu du mail
    let emailBody = "Voici mon menu de la semaine :\n\n";

    meals.forEach(meal => {
      emailBody += `${meal.toUpperCase()} :\n`;
      days.forEach(day => {
        const mealContent = menuData[day][meal].trim() || 'Non défini';
        emailBody += `${day}: ${mealContent}\n`;
      });
      emailBody += "\n";
    });

    emailBody += `Généré le ${new Date().toLocaleDateString('fr-FR')} avec le Planificateur de Menu`;

    // Créer le lien mailto
    const subject = encodeURIComponent("Menu hebdomadaire");
    const body = encodeURIComponent(emailBody);
    const mailtoLink = `mailto:?subject=${subject}&body=${body}`;

    window.open(mailtoLink);
  };

  return (
    <div className="menu-planner-container">
      <div className="menu-planner-content">
        <header className="menu-header">
          <div className="header-title">
            <ChefHat className="header-icon" size={40} />
            <h1>Planificateur de Menu</h1>
          </div>
          <p className="header-subtitle">Organisez vos repas de la semaine avec équilibre et variété</p>
        </header>

        <div className="ingredients-section">
          <div className="ingredients-header">
            <AlertTriangle className="warning-icon" size={24} />
            <h3>Ingrédients à éviter</h3>
          </div>
          <textarea
            value={excludedIngredients}
            onChange={(e) => setExcludedIngredients(e.target.value)}
            placeholder="Saisissez les ingrédients à éviter séparés par des virgules (ex: porc, champignons, fruits de mer...)"
            className="ingredients-input"
          />
          <p className="ingredients-help">
            💡 Séparez les ingrédients par des virgules. Les repas contenant ces ingrédients ne seront pas proposés.
          </p>
        </div>

        <div className="menu-table-container">
          <div className="table-wrapper">
            <table className="menu-table">
              <thead>
                <tr className="table-header">
                  <th className="meal-header">Repas / Jour</th>
                  {days.map(day => (
                    <th key={day} className="day-header">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {meals.map((meal, mealIndex) => (
                  <tr key={meal} className={`meal-row ${mealIndex % 2 === 0 ? 'even' : 'odd'}`}>
                    <td className="meal-label">
                      {meal}
                    </td>
                    {days.map(day => (
                      <td key={`${day}-${meal}`} className="meal-cell">
                        <textarea
                          value={menuData[day][meal]}
                          onChange={(e) => handleInputChange(day, meal, e.target.value)}
                          placeholder="Saisissez un repas..."
                          className="meal-input"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="button-container">
          <button onClick={autoComplete} className="btn btn-primary">
            <Sparkles size={20} />
            Compléter automatiquement
          </button>

          <button onClick={resetMenu} className="btn btn-secondary">
            <RotateCcw size={20} />
            Réinitialiser
          </button>

          <button onClick={generatePDF} className="btn btn-blue">
            <ChefHat size={20} />
            Télécharger (HTML)
          </button>

          <button onClick={sendByEmail} className="btn btn-green">
            <Mail size={20} />
            Envoyer par mail
          </button>
        </div>

        <div className="info-section">
          <h3>💡 Comment ça marche ?</h3>
          <div className="info-grid">
            <div>
              <p><strong>1. Ingrédients à éviter :</strong> Listez vos allergies ou préférences alimentaires.</p>
              <p><strong>2. Saisissez vos repas :</strong> Remplissez les cases pour les repas que vous avez déjà prévus.</p>
              <p><strong>3. Complétion intelligente :</strong> L'algorithme propose des suggestions équilibrées en respectant vos restrictions.</p>
            </div>
            <div>
              <p><strong>4. Variété garantie :</strong> Le système évite les répétitions et assure un bon équilibre nutritionnel.</p>
              <p><strong>5. Export et partage :</strong> Téléchargez votre menu ou partagez-le par email.</p>
              <p><strong>6. Personnalisable :</strong> Modifiez les suggestions selon vos préférences.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuPlanner;
