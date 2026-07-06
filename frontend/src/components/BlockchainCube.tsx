export function BlockchainCube() {
  return (
    <div className="blockchainCube" aria-hidden="true">
      <div className="cube">
        <div className="cube__face cube__face--front">
          <span>FHE</span>
        </div>
        <div className="cube__face cube__face--back">
          <span>0x</span>
        </div>
        <div className="cube__face cube__face--right">
          <span>ZK</span>
        </div>
        <div className="cube__face cube__face--left">
          <span>🔐</span>
        </div>
        <div className="cube__face cube__face--top">
          <span>Ξ</span>
        </div>
        <div className="cube__face cube__face--bottom">
          <span>◈</span>
        </div>
      </div>
      <div className="cube__shadow" />
    </div>
  );
}
