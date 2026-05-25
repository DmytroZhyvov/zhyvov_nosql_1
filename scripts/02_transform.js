// scripts/02_transform.js
// Запуск: mongosh "ВАШ_URI" --file scripts/02_transform.js

// Використовуємо базу spotify
use("spotify");

// Видаляємо колекцію tracks, якщо вона існує
db.tracks.drop()

//Трансформуємо схеми через Aggregation Pipeline

db.tracks_raw.aggregate([
    //Залишаємо необхідні поля
    {
        $project: {
            track_id: 1,
            track_name: 1,
            album_name: 1,
            explicit: 1,
            popularity: 1,
            duration_ms: 1,
            track_genre: 1,

            // Перейменовуємо artists -> artists_raw
            artists_raw: "$artists",

            // Aудіофічі
            danceability: 1,
            energy: 1,
            loudness: 1,
            speechiness: 1,
            acousticness: 1,
            instrumentalness: 1,
            liveness: 1,
            valence: 1,
            tempo: 1,
            key: 1,
            mode: 1,
            time_signature: 1
        }
    },
    // Перетворюємо артистів
    {
        $addFields: {
            artists: {
                $map: {
                    input: { $split:["$artists_raw", ";"] },
                    as: "artist",
                    in: { $trim: {input: "$$artist" } }
                }
            }
        }
    },

    // Формуємо аудіо-характеристики та обчислюємо поля
    {

    $addFields: {
      audio_features: {
        danceability: "$danceability",
        energy: "$energy",
        loudness: "$loudness",
        speechiness: "$speechiness",
        acousticness: "$acousticness",
        instrumentalness: "$instrumentalness",
        liveness: "$liveness",
        valence: "$valence",
        tempo: "$tempo",
        key: "$key",
        mode: "$mode",
        time_signature: "$time_signature"
      }
    }
  },
    {
      // Додаємо поле duration_sec
        $addFields: {
            duration_sec: {
                $round: [
                    { $divide: ["$duration_ms", 1000] },
                    1
                ]
            }
        }
    },
    {
        // Додаємо popularity_tier
        $addFields: {
            popularity_tier: {
                $cond: {
                    if: { $gte: ["$popularity", 70] },
                    then: "high",
                    else: {
                        $cond: {
                            if: { $gte: ["$popularity", 40] },
                            then: "medium",
                            else: "low"
                        }
                    }
                }
            }
        }
    },
    // 8. Прибираємо зайві поля
    {
        $project: {
            danceability: 0,
            energy: 0,
            loudness: 0,
            speechiness: 0,
            acousticness: 0,
            instrumentalness: 0,
            liveness: 0,
            valence: 0,
            tempo: 0,
            key: 0,
            mode: 0,
            time_signature: 0,
            artists_raw: 0,
            "Unnamed: 0": 0
        }
    },
    // Зберігаємо результат у tracks
  {
    $out: "tracks"
  }
])

print("Кількість документів:")
print(db.tracks.countDocuments())

print("Приклад документа:")
printjson(db.tracks.findOne())