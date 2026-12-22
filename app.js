const dataUrl = new URL("dbimage/dbHeroes.json", document.baseURI);
const movieFilter = document.querySelector("#movie-filter");
const charactersContainer = document.querySelector("#characters");
const resultsCount = document.querySelector("#results-count");

const statusLabels = {
  alive: "Жив",
  deceased: "Погиб",
  destroyed: "Уничтожен",
  unknown: "Неизвестно",
};

function createTextElement(tagName, label, value) {
  const element = document.createElement(tagName);
  const heading = document.createElement("strong");
  heading.textContent = `${label}: `;
  element.append(heading, value);
  return element;
}

function createCharacterCard(character) {
  const card = document.createElement("article");
  card.className = "character-card";

  const image = document.createElement("img");
  image.className = "character-photo";
  image.src = new URL(character.photo, dataUrl).href;
  image.alt = `Фото персонажа: ${character.name}`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.hidden = true;
  }, { once: true });

  const info = document.createElement("div");
  info.className = "character-info";

  const name = document.createElement("h2");
  name.textContent = character.name || "Имя не указано";
  info.append(name);

  info.append(createTextElement("p", "Настоящее имя", character.realName || "не указано"));

  const movies = Array.isArray(character.movies)
    ? character.movies.map((movie) => movie.trim()).filter(Boolean)
    : [];
  const moviesElement = document.createElement("div");
  moviesElement.className = "movie-section";
  const moviesLabel = document.createElement("p");
  const label = document.createElement("strong");
  label.textContent = "Фильмы:";
  moviesLabel.append(label);
  moviesElement.append(moviesLabel);

  if (movies.length) {
    const list = document.createElement("ul");
    list.className = "movie-list";
    for (const movie of movies) {
      const item = document.createElement("li");
      item.textContent = movie;
      list.append(item);
    }
    moviesElement.append(list);
  } else {
    const unavailable = document.createElement("p");
    unavailable.textContent = "Нет данных";
    moviesElement.append(unavailable);
  }

  const statusKey = (character.status || "unknown").toLowerCase();
  const status = document.createElement("p");
  const statusLabel = document.createElement("strong");
  statusLabel.textContent = "Статус: ";
  const badge = document.createElement("span");
  badge.className = "status";
  badge.dataset.status = statusKey;
  badge.textContent = statusLabels[statusKey] || character.status || "Неизвестно";
  status.append(statusLabel, badge);

  info.append(moviesElement, status);
  card.append(image, info);
  return card;
}

function renderCharacters(characters) {
  const selectedMovie = movieFilter.value;
  const visibleCharacters = selectedMovie === "all"
    ? characters
    : characters.filter((character) => (
      Array.isArray(character.movies)
      && character.movies.some((movie) => movie.trim() === selectedMovie)
    ));

  charactersContainer.replaceChildren();
  if (!visibleCharacters.length) {
    const message = document.createElement("p");
    message.className = "message";
    message.textContent = "Для выбранного фильма персонажи не найдены.";
    charactersContainer.append(message);
  } else {
    const cards = visibleCharacters.map(createCharacterCard);
    charactersContainer.append(...cards);
  }

  resultsCount.textContent = `Показано персонажей: ${visibleCharacters.length}`;
}

async function loadCharacters() {
  try {
    const response = await fetch(dataUrl);
    if (!response.ok) {
      throw new Error(`Не удалось загрузить базу персонажей (HTTP ${response.status}).`);
    }

    const characters = await response.json();
    if (!Array.isArray(characters)) {
      throw new Error("Файл базы персонажей имеет неверный формат.");
    }

    const movies = [...new Set(
      characters.flatMap((character) => (
        Array.isArray(character.movies)
          ? character.movies.map((movie) => movie.trim()).filter(Boolean)
          : []
      )),
    )].sort((first, second) => first.localeCompare(second, "ru"));

    for (const movie of movies) {
      const option = document.createElement("option");
      option.value = movie;
      option.textContent = movie;
      movieFilter.append(option);
    }

    movieFilter.disabled = false;
    movieFilter.addEventListener("change", () => renderCharacters(characters));
    renderCharacters(characters);
  } catch (error) {
    console.error("Ошибка загрузки героев:", error);
    charactersContainer.replaceChildren();
    const message = document.createElement("p");
    message.className = "message message--error";
    message.textContent = error instanceof Error
      ? `${error.message} Запустите страницу через локальный веб-сервер.`
      : "Не удалось загрузить героев. Запустите страницу через локальный веб-сервер.";
    charactersContainer.append(message);
    resultsCount.textContent = "";
  }
}

loadCharacters();
