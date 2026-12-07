function getExtension(dataUrl) {
  const match = /^data:image\/(\w+)/.exec(dataUrl);
  if (!match) return 'png';
  return match[1] === 'jpeg' ? 'jpg' : match[1];
}

export default function DownloadImageButton({
  image,
  fileName = 'time-capsule-photo',
  className = '',
  children = 'Download photo',
}) {
  if (!image) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = image;
    a.download = `${fileName}.${getExtension(image)}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <button type="button" className={className} onClick={handleDownload}>
      {children}
    </button>
  );
}