use("spotify")

print("Завдання 1. Аналіз запиту та індексація")

print("Explain без індексу")

printjson(
  db.tracks.find({
    track_genre: "pop",
    "audio_features.danceability": { $gte: 0.7 }
  }).sort({ popularity: -1 }).explain("executionStats")
)

print("Створюємо індекс")

db.tracks.createIndex({
  track_genre: 1,
  "audio_features.danceability": 1,
  popularity: -1
})

print("Explain після створення індексу")

printjson(
  db.tracks.find({
    track_genre: "pop",
    "audio_features.danceability": { $gte: 0.7 }
  }).sort({ popularity: -1 }).explain("executionStats")
)

print("Завдання 2. Індекс для пошуку музики для роботи")
print("Створюємо складений індекс:")

db.tracks.createIndex({
  "audio_features.instrumentalness": 1,
  "audio_features.speechiness": 1,
  explicit: 1
})

print("Перевіряємо explain():")

printjson(
  db.tracks.find({
    "audio_features.instrumentalness": { $gt: 0.5 },
    "audio_features.speechiness": { $lt: 0.1 },
    explicit: false
  }).explain("executionStats")
)