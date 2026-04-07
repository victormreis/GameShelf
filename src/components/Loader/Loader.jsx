import './Loader.css';

const Loader = ({ text = 'Loading...' }) => (
  <div className="loader-wrapper">
    <div className="loader-ring">
      <div /><div /><div /><div />
    </div>
    {text && <p className="loader-text">{text}</p>}
  </div>
);

export default Loader;
