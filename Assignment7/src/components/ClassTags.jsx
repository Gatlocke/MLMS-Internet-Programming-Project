import "./ClassTags.css";

export default function ClassTags({ classes }) {
  return (
    <ul className="class-tags">
      {classes.map((code, index) => (
        <li key={`${code}-${index}`} className="class-tag">
          {code}
        </li>
      ))}
    </ul>
  );
}