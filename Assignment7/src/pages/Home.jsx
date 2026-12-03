import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div>
      <h2>Find people to study with</h2>
      <p>
        Study Group Finder helps students find classmates studying the same
        classes and organize study groups for exams.
      </p>

      <h3>How it works</h3>
      <ol>
        <li>
          <Link to="/profile">Create your profile</Link> with your name and
          classes.
        </li>
        <li>
          <Link to="/search">Search for students</Link> by class code or by name.
        </li>
        <li>Request to study together, or create a study group.</li>
      </ol>
    </div>
  );
}