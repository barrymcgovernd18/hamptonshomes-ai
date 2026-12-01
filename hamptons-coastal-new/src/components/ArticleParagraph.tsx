// Renders one block of article text. Two light conventions, both of which
// still read cleanly as plain text in the app:
//   "Label: rest of the sentence"  -> the label is set in bold
//   lines beginning with "• "      -> a bulleted list
const LABEL = /^([A-Z][^.:!?\n]{1,34}):(\s|$)/;

function Lead({ text }: { text: string }) {
  const match = text.match(LABEL);
  if (!match) return <p>{text}</p>;
  const label = match[1];
  return (
    <p>
      <strong className="font-bold text-snow">{label}:</strong>
      {text.slice(label.length + 1)}
    </p>
  );
}

export default function ArticleParagraph({ text }: { text: string }) {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const isBullet = (line: string) => /^[•\-–]\s+/.test(line);
  const intro = lines.filter((line) => !isBullet(line)).join(" ");
  const bullets = lines.filter(isBullet).map((line) => line.replace(/^[•\-–]\s+/, ""));
  if (bullets.length === 0) return <Lead text={intro} />;
  return (
    <>
      {intro && <Lead text={intro} />}
      <ul>
        {bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </>
  );
}
