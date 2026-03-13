import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRotating, setIsRotating] = useState(false);

  useEffect(() => {
    const fetchCountries = async () => {
      const primaryUrl =
        "https://restcountries.com/v3.1/all?fields=name,capital,region,population,flags,languages,currencies";
      const fallbackUrl =
        "https://restcountries.com/v2/all?fields=name,capital,region,population,flag,languages,currencies";

      try {
        let response = await fetch(primaryUrl);
        if (!response.ok) {
          response = await fetch(fallbackUrl);
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        const normalized = Array.isArray(data)
          ? data.map((item) => {
              if (item.name?.common) return item;
              return {
                ...item,
                name: { common: item.name || "Unknown" },
                flags: { png: item.flag, svg: item.flag },
                languages: item.languages || {},
                currencies: item.currencies || {},
              };
            })
          : [];

        setCountries(normalized);
        setSelectedCountry(
          normalized[Math.floor(Math.random() * normalized.length)]
        );
      } catch (err) {
        setError(err.message || "Fetch failed");
      } finally {
        setLoading(false);
      }
    };

    fetchCountries();
  }, []);

  const pickCountry = () => {
    if (!countries.length || isRotating) return;
    setIsRotating(true);
  };

  const handleAnimationEnd = () => {
    if (!countries.length) return;
    const randomCountry =
      countries[Math.floor(Math.random() * countries.length)];
    setSelectedCountry(randomCountry);
    setIsRotating(false);
  };

  if (loading) {
    return <h2 style={{ textAlign: "center", marginTop: 40 }}>Loading globe data...</h2>;
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", marginTop: 40, color: "red" }}>
        <h2>Error loading countries</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <h1>🌍 World Lottery Globe</h1>

      {/* Globe */}
      <div style={{ perspective: 1000, margin: "auto", width: 45, height: 45 }}>
        <div
          onAnimationEnd={handleAnimationEnd}
          style={{
            margin: "auto",
            width: 120,
            height: 120,
            borderRadius: "50%",
            backgroundImage:
              "url(./globe.png)",
            backgroundSize: "cover",
            boxShadow: "inset -15px 8px 20px rgba(0,0,0,0.5)",
            border: "2px solid white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: isRotating ? "spin 2.2s ease-out" : "none",
          }}
        >
          <div style={{ fontWeight: "bold" }}>
            {isRotating ? "Spinning..." : "Click Button"}
          </div>
        </div>
      </div>

      {/* Button */}
      <button
        onClick={pickCountry}
        disabled={isRotating}
        style={{
          marginTop: 10,
          padding: "10px 20px",
          borderRadius: 8,
          border: "none",
          backgroundColor: "#053b5f",
          color: "white",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        {isRotating ? "Spinning..." : "Rotate Globe"}
      </button>

      {/* Country Card */}
      <div
        style={{
          marginTop: 30,
          display: "inline-block",
          padding: 20,
          background: "rgba(232, 216, 216, 0.6)",
          borderRadius: 12,
          backdropFilter: "blur(6px)",
          minWidth: 300,
          textAlign: "left",
        }}
      >
        <h2>{selectedCountry?.name?.common}</h2>

        <img
          src={selectedCountry?.flags?.png}
          alt="flag"
          width={180}
          style={{ borderRadius: 8 }}
        />

        <p>
          <strong>Capital:</strong>{" "}
          {Array.isArray(selectedCountry?.capital)
            ? selectedCountry.capital.join(", ")
            : selectedCountry?.capital || "N/A"}
        </p>

        <p>
          <strong>Region:</strong> {selectedCountry?.region || "N/A"}
        </p>

        <p>
          <strong>Population:</strong>{" "}
          {selectedCountry?.population?.toLocaleString() || "N/A"}
        </p>

        <p>
          <strong>Languages:</strong>{" "}
          {selectedCountry?.languages
            ? Object.values(selectedCountry.languages).join(", ")
            : "N/A"}
        </p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotateY(0deg); }
          to { transform: rotateY(1080deg); }
        }
      `}</style>
    </div>
  );
}

export default App;
