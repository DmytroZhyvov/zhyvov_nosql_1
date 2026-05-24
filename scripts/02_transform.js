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
                    as: "artists",
                    in: { $trim: {input: "$$artist"} }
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

])