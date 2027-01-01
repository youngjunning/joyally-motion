// Seconds, pixels and radians. No browser or frame history is needed to evaluate a pose.
const MotionSample = (() => {
  function time(t) {
    if (!Number.isFinite(t) || t < 0) throw new RangeError('Expected nonnegative seconds')
  }
  // Analytic critically damped spring. Retarget using the old pose at the event time.
  function spring({x,v},target,t) {
    time(t)
    const k=23, d=x-target, a=v+k*d, decay=Math.exp(-k*t)
    return {x:target+(d+a*t)*decay, v:(v-k*a*t)*decay}
  }
  function sample(seconds) {
    time(seconds)
    const t=seconds%2, cx=185, cy=186, radius=112, water=288
    const omega=5*Math.PI/6, angle=omega*t
    const top=cy-radius, g=2*(water-top), flight=Math.min(t,1)
    const x=cx+radius*omega*flight, y=top+g*flight*flight/2
    const ripple=Math.min(1,Math.max(0,(t-1)/.72))
    // Fade in at the start. The preceding cycle has already settled.
    return {cx,cy,radius,water,omega,angle,x,y,t,
      opacity:t<=1?Math.min(1,t/.065):0,
      ripple:ripple===1?0:ripple}
  }
  return {spring,sample}
})()
if (typeof module !== 'undefined') module.exports=MotionSample
