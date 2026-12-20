import { useState } from "react";
import { CupMark } from "./Logo";
import { formatNumber } from "../utils/format";
import { useI18n } from "../i18n";

// One big photo + small ones to switch between. Photos that fail to load are dropped.
export default function ProductGallery({ images, name }) {
  const { t } = useI18n();
  const [broken, setBroken] = useState([]);
  const [chosen, setChosen] = useState(null);

  const photos = images.filter((url) => !broken.includes(url));
  const current = photos.includes(chosen) ? chosen : photos[0];
  const markBroken = (url) => setBroken((list) => [...list, url]);

  return (
    <div className="gallery">
      <div className="gallery-main">
        {current ? (
          <img key={current} src={current} alt={name} onError={() => markBroken(current)} />
        ) : (
          <CupMark className="product-placeholder" />
        )}
      </div>

      {photos.length > 1 && (
        <ul className="gallery-thumbs">
          {photos.map((url, index) => (
            <li key={url}>
              <button
                type="button"
                aria-pressed={url === current}
                aria-label={t("product.photo", { number: formatNumber(index + 1), total: formatNumber(photos.length) })}
                onClick={() => setChosen(url)}
              >
                <img src={url} alt="" onError={() => markBroken(url)} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
