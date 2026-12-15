# CareerTrack AI

CareerTrack AI is a React/Vite frontend and Spring Boot backend with MySQL persistence and Gemini-powered resume analysis.

## Run the full application with containers

Requirements: Docker Engine with the Compose plugin (or a compatible `docker compose` implementation).

1. Copy `.env.example` to `.env`.
2. Set unique database passwords, a random `JWT_SECRET` of at least 32 characters, and `GEMINI_API_KEY` if you want AI resume analysis.
3. Start the application from the project root:

   ```sh
   docker compose up --build
   ```

4. Open the frontend at <http://localhost:5173>. The backend API is at <http://localhost:8080/api>, with health at <http://localhost:8080/actuator/health>.

To stop the containers, press `Ctrl+C` and run `docker compose down`. Persistent MySQL data and uploaded resumes are kept in named volumes. To remove those too, run `docker compose down --volumes` (this permanently deletes that container data).

The frontend uses `VITE_API_BASE_URL` at image-build time; set it in `.env` when serving the frontend and backend on different public hosts. Set `CORS_ALLOWED_ORIGINS` to the exact public frontend origin for a deployed setup. Do not commit `.env` or place API secrets in frontend variables.

For local development without containers, see `backend/.env.example` for backend configuration, run MySQL with `docker compose -f backend/docker-compose.yml up -d`, then start the backend with Maven and frontend with `npm run dev`.
