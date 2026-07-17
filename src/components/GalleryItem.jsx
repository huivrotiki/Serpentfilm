import { memo } from 'react';

const GalleryItem = memo(function GalleryItem({ work, onClick }) {
  return (
    <div className="g-item" onClick={() => onClick(work.id)}>
      <div className="g-item-img">
        <img src={work.src} alt={work.title} loading="lazy" />
      </div>
      <div className="g-item-info">
        <div className="g-item-title">{work.title}</div>
        <div className="g-item-idx">{work.idx}</div>
      </div>
    </div>
  );
});

export default GalleryItem;
