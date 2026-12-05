
"use strict";

/* =========================================
   RECIPEBOX - COMPLETE JAVASCRIPT
   ========================================= */

const $ = id => document.getElementById(id);

const USERS_KEY = "recipebox_users";
const CURRENT_KEY = "recipebox_current_user";
const RECIPES_KEY = "recipebox_custom_recipes";

let currentUser = null;
let activeRecipe = null;
let cookingStep = 0;
let toastTimer;

/* =========================================
   DEFAULT RECIPES
   ========================================= */

const recipes = [
{
 id:"butter-chicken",
 name:"Butter Chicken",
 category:"Main Course",
 time:"40 mins",
 rating:"4.9",
 difficulty:"Medium",
 tags:["Indian","Dinner"],
 image:"https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800",
 ingredients:["500g chicken","2 tbsp butter","1 cup tomato puree","1/2 cup cream","Ginger garlic paste","Garam masala"],
 instructions:[
 "Prepare chicken with spices.",
 "Cook chicken thoroughly.",
 "Heat butter in a pan.",
 "Add tomato puree and spices.",
 "Add cream and cooked chicken.",
 "Simmer and serve."
 ]
},
{
 id:"pasta-alfredo",
 name:"Pasta Alfredo",
 category:"Main Course",
 time:"30 mins",
 rating:"4.8",
 difficulty:"Easy",
 tags:["Italian","Dinner"],
 image:"https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=800",
 ingredients:["200g pasta","2 tbsp butter","3 garlic cloves","1 cup cream","Parmesan cheese","Salt and pepper"],
 instructions:[
 "Boil pasta until tender.",
 "Melt butter in a pan.",
 "Add chopped garlic.",
 "Add cream and cheese.",
 "Mix pasta with sauce.",
 "Serve warm."
 ]
},
{
 id:"chocolate-cake",
 name:"Chocolate Cake",
 category:"Desserts",
 time:"45 mins",
 rating:"4.9",
 difficulty:"Medium",
 tags:["Chocolate","Dessert"],
 image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800",
 ingredients:["1 cup flour","1/2 cup cocoa powder","1 cup sugar","2 eggs","1/2 cup milk","1 tsp baking powder"],
 instructions:[
 "Mix flour and cocoa powder.",
 "Add sugar and baking powder.",
 "Whisk eggs and milk.",
 "Combine all ingredients.",
 "Pour into a cake tin.",
 "Bake until cooked."
 ]
},
{
 id:"veggie-salad",
 name:"Veggie Salad",
 category:"Healthy",
 time:"15 mins",
 rating:"4.7",
 difficulty:"Easy",
 tags:["Healthy","Fresh"],
 image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
 ingredients:["1 cucumber","2 tomatoes","1 carrot","Lettuce","Olive oil","Lemon juice"],
 instructions:[
 "Wash all vegetables.",
 "Chop vegetables.",
 "Place everything in a bowl.",
 "Add olive oil and lemon juice.",
 "Mix and serve."
 ]
},
{
 id:"tomato-soup",
 name:"Tomato Soup",
 category:"Soups",
 time:"25 mins",
 rating:"4.8",
 difficulty:"Easy",
 tags:["Soup","Vegetarian"],
 image:"https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
 ingredients:["5 tomatoes","1 onion","2 garlic cloves","1 tbsp butter","Salt and pepper"],
 instructions:[
 "Chop tomatoes and onion.",
 "Cook with garlic until soft.",
 "Blend until smooth.",
 "Heat butter in a pan.",
 "Add mixture and seasoning.",
 "Serve warm."
 ]
},
{
 id:"pancakes",
 name:"Pancakes",
 category:"Breakfast",
 time:"20 mins",
 rating:"4.8",
 difficulty:"Easy",
 tags:["Breakfast","Sweet"],
 image:"https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=800",
 ingredients:["1 cup flour","1 egg","3/4 cup milk","2 tbsp sugar","1 tsp baking powder"],
 instructions:[
 "Mix flour, sugar and baking powder.",
 "Add egg and milk.",
 "Whisk until smooth.",
 "Pour batter into a pan.",
 "Cook both sides.",
 "Serve with fruit."
 ]
},
{
 id:"samosa",
 name:"Vegetable Samosa",
 category:"Snacks",
 time:"35 mins",
 rating:"4.7",
 difficulty:"Medium",
 tags:["Indian","Snack"],
 image:"https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800",
 ingredients:["Pastry sheets","2 potatoes","1/2 cup peas","1 tsp cumin","Salt and spices"],
 instructions:[
 "Boil and mash potatoes.",
 "Mix with peas and spices.",
 "Fill pastry sheets.",
 "Fold into triangles.",
 "Cook until golden."
 ]
},
{
 id:"grilled-sandwich",
 name:"Grilled Sandwich",
 category:"Snacks",
 time:"15 mins",
 rating:"4.6",
 difficulty:"Easy",
 tags:["Quick","Snack"],
 image:"https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800",
 ingredients:["4 bread slices","Cheese","Tomato","Onion","Butter"],
 instructions:[
 "Prepare vegetables.",
 "Place vegetables and cheese on bread.",
 "Cover with another slice.",
 "Spread butter outside.",
 "Grill until golden."
 ]
}
];

/* =========================================
   STORAGE HELPERS
   ========================================= */

function readStorage(key, fallback = []) {
 try {
  return JSON.parse(localStorage.getItem(key)) ?? fallback;
 } catch {
  return fallback;
 }
}

function writeStorage(key, value) {
 localStorage.setItem(key, JSON.stringify(value));
}

function safe(value) {
 return String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;",
  "<":"&lt;",
  ">":"&gt;",
  '"':"&quot;",
  "'":"&#39;"
 }[char]));
}

function userStorageKey(type) {
 return `${type}_${currentUser.email}`;
}

function customRecipes() {
 return readStorage(RECIPES_KEY, []);
}

function allRecipes() {
 return [...recipes, ...customRecipes()];
}

function favorites() {
 return currentUser ? readStorage(userStorageKey("favorites"), []) : [];
}

function savedRecipes() {
 return currentUser ? readStorage(userStorageKey("saved"), []) : [];
}

/* =========================================
   TOAST MESSAGE
   ========================================= */

function showToast(message) {
 const toast = $("toast");

 toast.textContent = message;
 toast.classList.add("show");

 clearTimeout(toastTimer);

 toastTimer = setTimeout(() => {
  toast.classList.remove("show");
 }, 2500);
}

/* =========================================
   SCREEN NAVIGATION
   ========================================= */

function showScreen(id) {
 document.querySelectorAll(".screen").forEach(screen => {
  screen.classList.add("hidden");
 });

 $("mainApp").classList.add("hidden");

 $(id).classList.remove("hidden");
}

function showPage(id) {
 document.querySelectorAll(".app-page").forEach(page => {
  page.classList.add("hidden");
 });

 const page = $(id);

 if (!page) return;

 page.classList.remove("hidden");

 document.querySelectorAll(".nav-item").forEach(button => {
  button.classList.toggle(
   "active",
   button.dataset.page === id
  );
 });

 if (id === "homePage") renderHome();
 if (id === "categoriesPage") renderCategories();
 if (id === "savedPage") renderSaved();
 if (id === "favoritesPage") renderFavorites();
 if (id === "profilePage") renderProfile();
 if (id === "myRecipesPage") renderMyRecipes();
}

/* =========================================
   OPEN MAIN APP
   ========================================= */

function openApp(user) {
 currentUser = user;

 localStorage.setItem(CURRENT_KEY, user.email);

 document.querySelectorAll(".screen").forEach(screen => {
  screen.classList.add("hidden");
 });

 $("mainApp").classList.remove("hidden");

 document.querySelector(".welcome-row h2").textContent =
  `Hello, ${user.name.split(" ")[0]}! 👋`;

 $("profileName").textContent = user.name;
 $("profileEmail").textContent = user.email;

 showPage("homePage");
}

/* =========================================
   LOGIN AND SIGNUP
   ========================================= */

$("getStarted").addEventListener("click", () => {
 showScreen("loginPage");
});

$("showSignup").addEventListener("click", event => {
 event.preventDefault();
 showScreen("signupPage");
});

$("showLogin").addEventListener("click", event => {
 event.preventDefault();
 showScreen("loginPage");
});

$("signupForm").addEventListener("submit", event => {
 event.preventDefault();

 const name = $("signupName").value.trim();
 const email = $("signupEmail").value.trim().toLowerCase();
 const password = $("signupPassword").value;

 if (!name || !email || password.length < 6) {
  showToast("Please enter valid details.");
  return;
 }

 const users = readStorage(USERS_KEY, []);

 if (users.some(user => user.email === email)) {
  showToast("Email already registered.");
  return;
 }

 users.push({
  name,
  email,
  password
 });

 writeStorage(USERS_KEY, users);

 $("signupForm").reset();

 showToast("Account created successfully!");
 showScreen("loginPage");
});

$("loginForm").addEventListener("submit", event => {
 event.preventDefault();

 const email = $("loginEmail").value.trim().toLowerCase();
 const password = $("loginPassword").value;

 const user = readStorage(USERS_KEY, []).find(user =>
  user.email === email && user.password === password
 );

 if (!user) {
  showToast("Incorrect email or password.");
  return;
 }

 $("loginForm").reset();

 openApp(user);
 showToast("Welcome to RecipeBox!");
});

$("forgotPassword").addEventListener("click", event => {
 event.preventDefault();

 showToast("Password recovery requires an online service.");
});

document.querySelectorAll("[data-toggle]").forEach(button => {
 button.addEventListener("click", () => {
  const input = $(button.dataset.toggle);

  input.type = input.type === "password"
   ? "text"
   : "password";
 });
});

$("logoutButton").addEventListener("click", () => {
 localStorage.removeItem(CURRENT_KEY);

 currentUser = null;

 showScreen("loginPage");
 showToast("Logged out successfully.");
});

/* =========================================
   RECIPE CARD HTML
   ========================================= */

function recipeRow(recipe) {
 const isFavorite = favorites().includes(recipe.id);
 const isSaved = savedRecipes().includes(recipe.id);

 return `
 <article class="recipe-row">

  <img
   src="${safe(recipe.image)}"
   alt="${safe(recipe.name)}"
   data-open="${safe(recipe.id)}"
  >

  <div class="recipe-row-info"
       data-open="${safe(recipe.id)}">

   <h4>${safe(recipe.name)}</h4>

   <p>
    <i class="fa-regular fa-clock"></i>
    ${safe(recipe.time)} · ${safe(recipe.difficulty || "Easy")}
   </p>

   <p class="rating">
    ⭐ ${safe(recipe.rating || "5.0")}
   </p>

  </div>

  <button class="favorite-btn ${isFavorite ? "active" : ""}"
          data-fav="${safe(recipe.id)}">

   <i class="fa-${isFavorite ? "solid" : "regular"} fa-heart"></i>

  </button>

  <button class="favorite-btn ${isSaved ? "active" : ""}"
          data-save="${safe(recipe.id)}">

   <i class="fa-${isSaved ? "solid" : "regular"} fa-bookmark"></i>

  </button>

 </article>
 `;
}

function recipeCard(recipe) {
 return `
 <article class="recipe-card" data-open="${safe(recipe.id)}">

  <img src="${safe(recipe.image)}" alt="${safe(recipe.name)}">

  <div class="recipe-card-info">
   <h4>${safe(recipe.name)}</h4>
   <p>⭐ ${safe(recipe.rating)} · ${safe(recipe.time)}</p>
  </div>

 </article>
 `;
}

/* =========================================
   HOME PAGE
   ========================================= */

function renderHome() {
 if (!currentUser) return;

 const list = allRecipes();

 $("popularRecipes").innerHTML =
  list.slice(0, 5).map(recipeRow).join("");

 $("recentRecipes").innerHTML =
  list.slice(-4).reverse().map(recipeCard).join("");
}

/* =========================================
   SEARCH RECIPES
   ========================================= */

$("recipeSearch").addEventListener("input", event => {
 const query = event.target.value.trim().toLowerCase();

 const results = allRecipes().filter(recipe => {
  const text = [
   recipe.name,
   recipe.category,
   ...(recipe.tags || [])
  ].join(" ").toLowerCase();

  return text.includes(query);
 });

 const heading = document.querySelectorAll(".section-heading h3")[1];

 if (heading) {
  heading.textContent = query ? "Search Results" : "Popular Recipes";
 }

 $("popularRecipes").innerHTML = results.length
  ? results.map(recipeRow).join("")
  : '<p class="empty-state">No recipes found.</p>';
});

/* =========================================
   CATEGORIES
   ========================================= */

const categories = [
 {
  name:"Main Course",
  image:"https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600"
 },
 {
  name:"Snacks",
  image:"https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600"
 },
 {
  name:"Desserts",
  image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600"
 },
 {
  name:"Healthy",
  image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600"
 },
 {
  name:"Breakfast",
  image:"https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600"
 },
 {
  name:"Soups",
  image:"https://images.unsplash.com/photo-1547592180-85f173990554?w=600"
 }
];

function renderCategories() {
 $("categoryGrid").innerHTML = categories.map(category => {
  const count = allRecipes().filter(recipe =>
   recipe.category === category.name
  ).length;

  return `
   <button class="category-card"
           data-category="${safe(category.name)}">

    <img src="${category.image}" alt="${safe(category.name)}">

    <span>${safe(category.name)}</span>

    <small>(${count} recipes)</small>

   </button>
  `;
 }).join("");
}

function openCategory(name) {
 const results = allRecipes().filter(recipe =>
  recipe.category === name
 );

 $("categoryGrid").innerHTML = `
  <div class="category-results">

   <button class="text-btn" id="backCategories">
    ← All Categories
   </button>

   <h3>${safe(name)}</h3>

   <div class="recipe-list">
    ${results.map(recipeRow).join("")}
   </div>

   ${results.length ? "" : '<p class="empty-state">No recipes available.</p>'}

  </div>
 `;

 $("backCategories").addEventListener("click", renderCategories);
}

/* =========================================
   RECIPE DETAILS
   ========================================= */

function openRecipe(id) {
 const recipe = allRecipes().find(item => item.id === id);

 if (!recipe) return;

 activeRecipe = recipe;

 $("detailName").textContent = recipe.name;
 $("detailImage").src = recipe.image;
 $("detailImage").alt = recipe.name;

 $("detailRating").textContent = recipe.rating || "5.0";
 $("detailTime").textContent = recipe.time;

 $("detailTags").innerHTML =
  (recipe.tags || [recipe.category])
   .map(tag => `<span class="tag">${safe(tag)}</span>`)
   .join("");

 $("ingredientsList").innerHTML =
  recipe.ingredients.map(item => `<li>${safe(item)}</li>`).join("");

 $("instructionsList").innerHTML =
  recipe.instructions.map(item => `<li>${safe(item)}</li>`).join("");

 updateDetailFavorite();

 showPage("recipePage");
}

function updateDetailFavorite() {
 if (!activeRecipe) return;

 const isFavorite = favorites().includes(activeRecipe.id);

 $("detailFavorite").innerHTML =
  `<i class="fa-${isFavorite ? "solid" : "regular"} fa-heart"></i>`;
}

$("detailFavorite").addEventListener("click", () => {
 if (!activeRecipe) return;

 toggleFavorite(activeRecipe.id);
 updateDetailFavorite();
});

/* =========================================
   FAVORITES
   ========================================= */

function toggleFavorite(id) {
 let list = favorites();

 if (list.includes(id)) {
  list = list.filter(item => item !== id);
  showToast("Removed from favorites.");
 } else {
  list.push(id);
  showToast("Added to favorites!");
 }

 writeStorage(userStorageKey("favorites"), list);

 refreshLists();
}

function renderFavorites() {
 const list = allRecipes().filter(recipe =>
  favorites().includes(recipe.id)
 );

 $("favoriteRecipes").innerHTML =
  list.map(recipeRow).join("");

 $("favoriteEmpty").classList.toggle("hidden", list.length > 0);
}

/* =========================================
   SAVED RECIPES
   ========================================= */

function toggleSaved(id) {
 let list = savedRecipes();

 if (list.includes(id)) {
  list = list.filter(item => item !== id);
  showToast("Removed from saved.");
 } else {
  list.push(id);
  showToast("Recipe saved!");
 }

 writeStorage(userStorageKey("saved"), list);

 refreshLists();
}

function renderSaved() {
 const list = allRecipes().filter(recipe =>
  savedRecipes().includes(recipe.id)
 );

 $("savedRecipes").innerHTML =
  list.map(recipeRow).join("");

 $("savedEmpty").classList.toggle("hidden", list.length > 0);
}

function refreshLists() {
 renderHome();
 renderFavorites();
 renderSaved();
 renderProfile();

 if (activeRecipe) {
  updateDetailFavorite();
 }
}

/* =========================================
   ADD YOUR OWN RECIPE
   ========================================= */

$("addRecipeForm").addEventListener("submit", event => {
 event.preventDefault();

 const name = $("newRecipeName").value.trim();
 const image = $("newRecipeImage").value.trim();
 const category = $("newRecipeCategory").value;
 const time = $("newRecipeTime").value.trim();

 const ingredients = $("newRecipeIngredients")
  .value.split("\n").map(x => x.trim()).filter(Boolean);

 const instructions = $("newRecipeInstructions")
  .value.split("\n").map(x => x.trim()).filter(Boolean);

 if (!name || !category || !time ||
     !ingredients.length || !instructions.length) {
  showToast("Please complete all fields.");
  return;
 }

 if (image && !/^https?:\/\//i.test(image)) {
  showToast("Enter a valid image URL.");
  return;
 }

 const recipe = {
  id:"custom-" + Date.now(),
  owner:currentUser.email,
  name,
  category,
  time,
  rating:"5.0",
  difficulty:"Easy",
  tags:["My Recipe"],
  image:image || "https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
  ingredients,
  instructions
 };

 const list = customRecipes();

 list.push(recipe);

 writeStorage(RECIPES_KEY, list);

 $("addRecipeForm").reset();

 showToast("Recipe added successfully!");

 showPage("myRecipesPage");
});

/* =========================================
   MY RECIPES
   ========================================= */

function renderMyRecipes() {
 const list = customRecipes().filter(recipe =>
  recipe.owner === currentUser.email
 );

 $("myRecipesList").innerHTML = list.map(recipe => `
  <article class="recipe-row">

   <img src="${safe(recipe.image)}"
        alt="${safe(recipe.name)}"
        data-open="${safe(recipe.id)}">

   <div class="recipe-row-info"
        data-open="${safe(recipe.id)}">

    <h4>${safe(recipe.name)}</h4>
    <p>${safe(recipe.category)} · ${safe(recipe.time)}</p>

   </div>

   <button class="favorite-btn"
           data-delete="${safe(recipe.id)}">

    <i class="fa-solid fa-trash"></i>

   </button>

  </article>
 `).join("");

 $("myRecipesEmpty").classList.toggle("hidden", list.length > 0);
}

function deleteRecipe(id) {
 if (!confirm("Delete this recipe?")) return;

 writeStorage(
  RECIPES_KEY,
  customRecipes().filter(recipe =>
   !(recipe.id === id && recipe.owner === currentUser.email)
  )
 );

 writeStorage(
  userStorageKey("favorites"),
  favorites().filter(item => item !== id)
 );

 writeStorage(
  userStorageKey("saved"),
  savedRecipes().filter(item => item !== id)
 );

 renderMyRecipes();
 renderProfile();

 showToast("Recipe deleted.");
}

/* =========================================
   PROFILE
   ========================================= */

function renderProfile() {
 if (!currentUser) return;

 $("profileName").textContent = currentUser.name;
 $("profileEmail").textContent = currentUser.email;

 $("myRecipeCount").textContent =
  customRecipes().filter(recipe =>
   recipe.owner === currentUser.email
  ).length;

 $("myFavoriteCount").textContent = favorites().length;
 $("mySavedCount").textContent = savedRecipes().length;
}

$("profileButton").addEventListener("click", () => {
 showPage("profilePage");
});

$("settingsButton").addEventListener("click", () => {
 alert("RecipeBox Settings");
});

$("aboutButton").addEventListener("click", () => {
 alert("RecipeBox\nDiscover • Cook • Enjoy");
});

/* =========================================
   GUIDED COOKING MODE
   ========================================= */

$("startCooking").addEventListener("click", () => {
 if (!activeRecipe) return;

 cookingStep = 0;

 renderCookingMode();
});

function renderCookingMode() {
 let overlay = $("cookingOverlay");

 if (!overlay) {
  overlay = document.createElement("div");
  overlay.id = "cookingOverlay";
  overlay.className = "cooking-overlay";

  document.body.appendChild(overlay);
 }

 const steps = activeRecipe.instructions;
 const percent = ((cookingStep + 1) / steps.length) * 100;

 overlay.innerHTML = `
  <div class="cooking-card">

   <div class="eyebrow">RECIPEBOX COOKING MODE</div>

   <h2>${safe(activeRecipe.name)}</h2>

   <p>Step ${cookingStep + 1} of ${steps.length}</p>

   <div class="cooking-progress">
    <span style="width:${percent}%"></span>
   </div>

   <p class="cooking-instruction">
    ${safe(steps[cookingStep])}
   </p>

   <button class="primary-btn full-btn" id="nextStep">
    ${cookingStep === steps.length - 1 ? "Finish Cooking" : "Next Step →"}
   </button>

   <button class="cooking-exit" id="exitCooking">
    Exit Cooking Mode
   </button>

  </div>
 `;

 $("nextStep").addEventListener("click", () => {
  if (cookingStep < steps.length - 1) {
   cookingStep++;
   renderCookingMode();
  } else {
   overlay.remove();
   showToast("Cooking completed!");
  }
 });

 $("exitCooking").addEventListener("click", () => {
  overlay.remove();
 });
}

/* =========================================
   GLOBAL CLICK EVENTS
   ========================================= */

document.addEventListener("click", event => {

 const page = event.target.closest("[data-page]");

 if (page) {
  showPage(page.dataset.page);
  return;
 }

 const recipeButton = event.target.closest("[data-recipe]");

 if (recipeButton) {
  openRecipe(recipeButton.dataset.recipe);
  return;
 }

 const category = event.target.closest("[data-category]");

 if (category) {
  openCategory(category.dataset.category);
  return;
 }

 const open = event.target.closest("[data-open]");

 if (open) {
  openRecipe(open.dataset.open);
  return;
 }

 const favorite = event.target.closest("[data-fav]");

 if (favorite) {
  toggleFavorite(favorite.dataset.fav);
  return;
 }

 const save = event.target.closest("[data-save]");

 if (save) {
  toggleSaved(save.dataset.save);
  return;
 }

 const remove = event.target.closest("[data-delete]");

 if (remove) {
  deleteRecipe(remove.dataset.delete);
 }
});

/* =========================================
   APP STARTUP
   ========================================= */

function initialize() {
 $("mainApp").classList.add("hidden");

 const email = localStorage.getItem(CURRENT_KEY);

 const user = readStorage(USERS_KEY, []).find(item =>
  item.email === email
 );

 if (user) {
  openApp(user);
 } else {
  currentUser = null;
  showScreen("splashPage");
 }
}

initialize();
