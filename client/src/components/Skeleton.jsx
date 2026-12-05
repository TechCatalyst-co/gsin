// Grey placeholders shaped like the real layout, shown while content loads.
// The label is announced to screen readers; the blocks themselves are hidden.

const Bar = ({ w = '100%', h = 14, className = '' }) => <span className={`sk ${className}`} style={{ width: w, height: h }} />;

export function SkeletonRows({ count = 6 }) {
  return (
    <div className="rows" aria-hidden="true">
      {Array.from({ length: count }, (_, n) => (
        <div key={n} className="row sk-row">
          <div className="row-text">
            <Bar w={`${72 - (n % 3) * 12}%`} h={18} />
            <Bar w="92%" />
            <Bar w="60%" />
            <Bar w="34%" h={12} />
          </div>
        </div>
      ))}
    </div>
  );
}

function SkeletonLead() {
  return (
    <div className="lead" aria-hidden="true">
      <div className="lead-text">
        <Bar w="88%" h={44} />
        <Bar w="64%" h={44} />
        <Bar w="96%" h={16} className="sk-gap" />
        <Bar w="80%" h={16} />
        <Bar w="30%" h={12} className="sk-gap" />
      </div>
    </div>
  );
}

export function SkeletonFront({ label = 'Loading the news' }) {
  return (
    <div className="shell" role="status" aria-label={label}>
      <SkeletonLead />
      <div className="front">
        <div><SkeletonRows count={6} /></div>
        <div aria-hidden="true"><Bar h={180} /></div>
      </div>
    </div>
  );
}

export function SkeletonStory({ label = 'Loading the story' }) {
  return (
    <div className="shell" role="status" aria-label={label}>
      <div className="story" aria-hidden="true">
        <Bar w={120} h={14} />
        <Bar w="94%" h={40} className="sk-gap" />
        <Bar w="70%" h={40} />
        <Bar w="40%" h={14} className="sk-gap" />
        <Bar h={220} className="sk-gap" />
        {Array.from({ length: 6 }, (_, n) => <Bar key={n} w={n === 5 ? '55%' : '100%'} h={16} className={n === 0 ? 'sk-gap' : ''} />)}
      </div>
    </div>
  );
}

export function SkeletonBlock({ label = 'Loading', lines = 8 }) {
  return (
    <div role="status" aria-label={label}>
      <div className="sk-block" aria-hidden="true">
        <Bar w="50%" h={24} />
        {Array.from({ length: lines }, (_, n) => <Bar key={n} w={n % 4 === 3 ? '62%' : '100%'} h={16} className={n === 0 ? 'sk-gap' : ''} />)}
      </div>
    </div>
  );
}
