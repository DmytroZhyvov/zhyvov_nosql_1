use("spotify")

print("Завдання 1. Топ-10 виконавців за середньою популярністю")

db.tracks.aggregate([
  {
    $unwind: "$artists"
  },
  {
    $group: {
      _id: "$artists",
      track_count: { $sum: 1 },
      avg_popularity: { $avg: "$popularity" }
    }
  },
  {
    $match: {
      track_count: { $gte: 5 }
    }
  },
  {
    $project: {
      _id: 0,
      artist: "$_id",
      avg_popularity: { $round: ["$avg_popularity", 1] }
    }
  },
  {
    $sort: {
      avg_popularity: -1
    }
  },
  {
    $limit: 10
  }
]).forEach(doc => printjson(doc))


print("Завдання 2. Розподіл треків за настроєм")
db.tracks.aggregate([
  // Визначаємо настрій
  {
    $addFields: {
      mood: {
        $cond: {
          if: {
            $and: [
              { $gte: ["$audio_features.valence", 0.5] },
              { $gte: ["$audio_features.energy", 0.5] }
            ]
          },
          then: "happy",
          else: {
            $cond: {
              if: {
                $and: [
                  { $lt: ["$audio_features.valence", 0.5] },
                  { $gte: ["$audio_features.energy", 0.5] }
                ]
              },
              then: "angry",
              else: {
                $cond: {
                  if: {
                    $and: [
                      { $gte: ["$audio_features.valence", 0.5] },
                      { $lt: ["$audio_features.energy", 0.5] }
                    ]
                  },
                  then: "calm",
                  else: "sad"
                }
              }
            }
          }
        }
      }
    }
  },
  // Групуємо по настрою
  {
    $group: {
      _id: "$mood",
      tracks_count: { $sum: 1 }
    }
  },
  // Формуємо результат
  {
    $project: {
      _id: 0,
      mood: "$_id",
      tracks_count: 1
    }
  },
  // Сортуємо
  {
    $sort: {
      tracks_count: -1
    }
  }
]).forEach(doc => printjson(doc))

print("Завдання 3. Найбільш танцювальний жанр")

db.tracks.aggregate([
  // Групуємо треки за жанром
  {
    $group: {
      _id: "$track_genre",
      tracks_count: { $sum: 1 },
      avg_danceability: { $avg: "$audio_features.danceability" },
      avg_energy: { $avg: "$audio_features.energy" },
      avg_valence: { $avg: "$audio_features.valence" }
    }
  },
  // Залишаємо тільки жанри, де є мінімум 100 треків
  {
    $match: {
      tracks_count: { $gte: 100 }
    }
  },
  // Формуємо результат
  {
    $project: {
      _id: 0,
      genre: "$_id",
      tracks_count: 1,
      avg_danceability: { $round: ["$avg_danceability", 2] },
      avg_energy: { $round: ["$avg_energy", 2] },
      avg_valence: { $round: ["$avg_valence", 2] }
    }
  },
  // Найбільш танцювальні жанри зверху
  {
    $sort: {
      avg_danceability: -1
    }
  }
]).forEach(doc => printjson(doc))


