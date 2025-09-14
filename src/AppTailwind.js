import React, { useState } from 'react';
import { ChefHat, Sparkles, RotateCcw, Mail, AlertTriangle } from 'lucide-react';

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
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex justify-center items-center gap-3 mb-4">
            <ChefHat className="text-orange-600" size={40} />
            <h1 className="text-4xl font-bold text-gray-800">Planificateur de Menu</h1>
          </div>
          <p className="text-gray-600 text-lg">Organisez vos repas de la semaine avec équilibre et variété</p>
        </header>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
          <div className="p-6 bg-gradient-to-r from-red-50 to-orange-50 border-b">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="text-red-500" size={24} />
              <h3 className="text-lg font-semibold text-gray-800">Ingrédients à éviter</h3>
            </div>
            <textarea
              value={excludedIngredients}
              onChange={(e) => setExcludedIngredients(e.target.value)}
              placeholder="Saisissez les ingrédients à éviter séparés par des virgules (ex: porc, champignons, fruits de mer...)"
              className="w-full p-4 border-2 border-gray-200 rounded-lg resize-none h-20 text-sm focus:border-red-400 focus:ring-2 focus:ring-red-200 transition-all duration-200"
            />
            <p className="text-sm text-gray-600 mt-2">
              💡 Séparez les ingrédients par des virgules. Les repas contenant ces ingrédients ne seront pas proposés.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="bg-gradient-to-r from-orange-500 to-amber-500">
                  <th className="p-4 text-white font-semibold text-left">Repas / Jour</th>
                  {days.map(day => (
                    <th key={day} className="p-4 text-white font-semibold text-center min-w-[140px]">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {meals.map((meal, mealIndex) => (
                  <tr key={meal} className={mealIndex % 2 === 0 ? 'bg-orange-25' : 'bg-amber-25'}>
                    <td className="p-4 font-semibold text-gray-700 bg-gradient-to-r from-orange-100 to-amber-100">
                      {meal}
                    </td>
                    {days.map(day => (
                      <td key={`${day}-${meal}`} className="p-2">
                        <textarea
                          value={menuData[day][meal]}
                          onChange={(e) => handleInputChange(day, meal, e.target.value)}
                          placeholder="Saisissez un repas..."
                          className="w-full p-3 border-2 border-gray-200 rounded-lg resize-none h-16 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-200 transition-all duration-200 hover:border-gray-300"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={autoComplete}
            className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:from-orange-600 hover:to-amber-600 transform hover:scale-105 transition-all duration-200"
          >
            <Sparkles size={20} />
            Compléter automatiquement
          </button>

          <button
            onClick={resetMenu}
            className="flex items-center gap-2 bg-gray-500 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:bg-gray-600 transform hover:scale-105 transition-all duration-200"
          >
            <RotateCcw size={20} />
            Réinitialiser
          </button>

          <button
            onClick={generatePDF}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-200"
          >
            <ChefHat size={20} />
            Télécharger (HTML)
          </button>

          <button
            onClick={sendByEmail}
            className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-200"
          >
            <Mail size={20} />
            Envoyer par mail
          </button>
        </div>

        <div className="mt-8 bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">💡 Comment ça marche ?</h3>
          <div className="grid md:grid-cols-2 gap-4 text-gray-600">
            <div>
              <p className="mb-2"><strong>1. Ingrédients à éviter :</strong> Listez vos allergies ou préférences alimentaires.</p>
              <p className="mb-2"><strong>2. Saisissez vos repas :</strong> Remplissez les cases pour les repas que vous avez déjà prévus.</p>
              <p><strong>3. Complétion intelligente :</strong> L'algorithme propose des suggestions équilibrées en respectant vos restrictions.</p>
            </div>
            <div>
              <p className="mb-2"><strong>4. Variété garantie :</strong> Le système évite les répétitions et assure un bon équilibre nutritionnel.</p>
              <p className="mb-2"><strong>5. Export et partage :</strong> Téléchargez votre menu ou partagez-le par email.</p>
              <p><strong>6. Personnalisable :</strong> Modifiez les suggestions selon vos préférences.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuPlanner;
