export const keyframes = {
  fromLeftToRight: {
    from: {
      left: '0%',
      transform: 'translateX(0%)',
    },
    to: {
      left: '100%',
      transform: 'translateX(-100%)',
    },
  },
  // RoxChain home page: a new block sliding into the live feed
  blockIn: {
    from: {
      opacity: 0,
      transform: 'translateY(-16px) scale(0.98)',
    },
    to: {
      opacity: 1,
      transform: 'translateY(0) scale(1)',
    },
  },
  // RoxChain home page: a digit of a live counter rolling to its new value
  digitRoll: {
    from: {
      opacity: 0,
      transform: 'translateY(70%)',
    },
    to: {
      opacity: 1,
      transform: 'translateY(0)',
    },
  },
  // RoxChain home page: ring around the "Live" dot
  livePulse: {
    '0%': {
      opacity: 0.7,
      transform: 'scale(1)',
    },
    '100%': {
      opacity: 0,
      transform: 'scale(3.2)',
    },
  },
  // RoxChain home page: chart bars growing from the baseline
  barGrow: {
    from: {
      transform: 'scaleY(0)',
    },
    to: {
      transform: 'scaleY(1)',
    },
  },
  skeletonShimmer: {
    from: {
      transform: 'translateX(-100%)',
    },
    to: {
      transform: 'translateX(100%)',
    },
  },
};
