from flask import Flask, jsonify
from flask_cors import CORS

from backend.api.image_api import image_bp
from backend.api.location_api import location_bp


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app)

    # Register blueprints (routes)
    app.register_blueprint(location_bp)
    app.register_blueprint(image_bp)

    @app.get("/health")
    def health():
        return jsonify({"status": "ok", "service": "GeoDrought-AI Backend"})

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
