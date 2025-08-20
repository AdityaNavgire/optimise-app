import React, { useEffect, useMemo, useState } from "react";

const Dashboard = () => {
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [minWidth, setMinWidth] = useState("");
  const [orientation, setOrientation] = useState("all");
  const [sortOrder, setSortOrder] = useState("authorAsc");

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    fetch("https://picsum.photos/v2/list?page=1&limit=10")
      .then(async (r) => {
        if (!r.ok) throw new Error(`Request failed: ${r.status}`);
        const data = await r.json();
        return data;
      })
      .then((data) => {
        if (!isActive) return;
        setPhotos(Array.isArray(data) ? data : []);
        setLoadError(null);
      })
      .catch((err) => {
        if (!isActive) return;
        setLoadError(err.message || "Failed to load images");
      })
      .finally(() => {
        if (!isActive) return;
        setIsLoading(false);
      });
    return () => {
      isActive = false;
    };
  }, []);

  const filteredAndSortedPhotos = useMemo(() => {
    const normalizedQuery = searchText.trim().toLowerCase();
    const numericMinWidth = Number(minWidth);

    let working = photos.filter((p) => {
      const matchesSearch = normalizedQuery
        ? `${p.author}`.toLowerCase().includes(normalizedQuery)
        : true;

      const matchesWidth = Number.isFinite(numericMinWidth)
        ? p.width >= numericMinWidth
        : true;

      let matchesOrientation = true;
      if (orientation === "landscape") matchesOrientation = p.width > p.height;
      if (orientation === "portrait") matchesOrientation = p.height > p.width;
      if (orientation === "square") matchesOrientation = p.width === p.height;

      return matchesSearch && matchesWidth && matchesOrientation;
    });

    const collator = new Intl.Collator(undefined, { sensitivity: "base" });

    const sorters = {
      authorAsc: (a, b) => collator.compare(a.author, b.author),
      authorDesc: (a, b) => collator.compare(b.author, a.author),
      widthAsc: (a, b) => a.width - b.width,
      widthDesc: (a, b) => b.width - a.width,
      heightAsc: (a, b) => a.height - b.height,
      heightDesc: (a, b) => b.height - a.height,
    };

    const sorter = sorters[sortOrder] || sorters.authorAsc;
    working.sort(sorter);
    return working;
  }, [photos, searchText, minWidth, orientation, sortOrder]);

  const handleClearFilters = () => {
    setSearchText("");
    setMinWidth("");
    setOrientation("all");
    setSortOrder("authorAsc");
  };
  // useEffect(() => {
  //   if (photos.length > 0) {
  //     // Assume first photo is the LCP image
  //     const firstImageUrl = `https://picsum.photos/id/${photos[0].id}/300/200`;

  //     const link = document.createElement("link");
  //     link.rel = "preload";
  //     link.as = "image";
  //     link.href = firstImageUrl;
  //     document.head.appendChild(link);

  //     // cleanup (optional, not critical for preload)
  //     return () => {
  //       document.head.removeChild(link);
  //     };
  //   }
  // }, [photos]);
  return (
    <div style={{ padding: "16px" }}>
      <h1 style={{ marginBottom: "12px" }}>Dashboard</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "12px",
          alignItems: "end",
          marginBottom: "16px",
        }}
      >
        <label style={{ display: "grid", gap: 4 }}>
          <span>Search by author</span>
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="e.g., Alejandro"
            style={{
              padding: "8px",
              borderRadius: 6,
              border: "1px solid #ccc",
            }}
          />
        </label>
        <label style={{ display: "grid", gap: 4 }}>
          <span>Min width (px)</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={minWidth}
            onChange={(e) => setMinWidth(e.target.value)}
            placeholder="e.g., 2000"
            style={{
              padding: "8px",
              borderRadius: 6,
              border: "1px solid #ccc",
            }}
          />
        </label>
        <label style={{ display: "grid", gap: 4 }}>
          <span>Orientation</span>
          <select
            value={orientation}
            onChange={(e) => setOrientation(e.target.value)}
            style={{
              padding: "8px",
              borderRadius: 6,
              border: "1px solid #ccc",
            }}
          >
            <option value="all">All</option>
            <option value="landscape">Landscape</option>
            <option value="portrait">Portrait</option>
            <option value="square">Square</option>
          </select>
        </label>
        <label style={{ display: "grid", gap: 4 }}>
          <span>Sort by</span>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            style={{
              padding: "8px",
              borderRadius: 6,
              border: "1px solid #ccc",
            }}
          >
            <option value="authorAsc">Author (A → Z)</option>
            <option value="authorDesc">Author (Z → A)</option>
            <option value="widthAsc">Width (asc)</option>
            <option value="widthDesc">Width (desc)</option>
            <option value="heightAsc">Height (asc)</option>
            <option value="heightDesc">Height (desc)</option>
          </select>
        </label>
        <button
          onClick={handleClearFilters}
          style={{
            padding: "10px 12px",
            borderRadius: 6,
            border: "1px solid #bbb",
            background: "#fafafa",
          }}
        >
          Clear
        </button>
      </div>

      {isLoading && <div style={{ padding: "12px" }}>Loading images…</div>}
      {loadError && (
        <div style={{ color: "crimson", padding: "12px" }}>
          Error: {loadError}
        </div>
      )}

      {!isLoading && !loadError && (
        <>
          <div style={{ marginBottom: "12px", color: "#555" }}>
            Showing {filteredAndSortedPhotos.length} of {photos.length} photos
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: "16px",
            }}
          >
            {filteredAndSortedPhotos.map((p) => (
              <article
                key={p.id}
                style={{
                  border: "1px solid #e5e5e5",
                  borderRadius: 10,
                  overflow: "hidden",
                  background: "white",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                }}
              >
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: "block" }}
                >
                  <img
                    src={`https://picsum.photos/id/${p.id}/300/200`}
                    alt={`Photo by ${p.author}`}
                    width={300}
                    height={200}
                    // loading="lazy"
                    style={{
                      display: "block",
                      width: 300,
                      height: 200,
                      objectFit: "cover",
                    }}
                  />
                </a>
                <div style={{ padding: "12px" }}>
                  <div style={{ fontWeight: 600 }}>{p.author}</div>
                  <div style={{ color: "#666", fontSize: 13 }}>
                    ID: {p.id} · {p.width}×{p.height}px
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
