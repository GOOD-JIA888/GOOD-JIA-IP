export default function SignalTitle({puppet}:{puppet:boolean}){
  if(puppet)return <h1 aria-label="GOOD-JIA" className="printTitle"><span/><i/></h1>
  return (
    <h1 className="wordmark">
      <svg
        viewBox="0 0 1200 210"
        preserveAspectRatio="none"
        role="img"
        aria-label="GOOD-JIA"
      >
        
        <defs>
          <linearGradient id="walnut">
            <stop stopColor="#594633" offset=".28"/>
            <stop stopColor="#594633" stopOpacity=".34" offset=".46"/>
            <stop stopColor="#594633" stopOpacity=".34" offset=".54"/>
            <stop stopColor="#594633" offset=".72"/>
          </linearGradient>
        </defs>
        <text
          x="595"
          y="183"
          textAnchor="middle"
          textLength="1185"
          lengthAdjust="spacingAndGlyphs"
        >
          GOOD-JIA
        </text>
        {[287,477].map(x=><g key={x} className="dreamEye"><ellipse cx={x} cy={98} rx={50} ry={56} fill="#fbf6ec"/><circle cx={x} cy={102} r={33} fill="#35271c"/><circle cx={x-10} cy={89} r={9} fill="white"/></g>)}
      </svg>
      
    </h1>
  );
}


