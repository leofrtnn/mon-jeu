/** Shared match-space geometry (portrait canvas). */
export const GAME_W = 720;
export const GAME_H = 1400;

export const PITCH = {
  left: 46,
  right: 674,
  top: 170,
  bottom: 1130,
  get w() { return this.right - this.left; },
  get h() { return this.bottom - this.top; },
  get cx() { return (this.left + this.right) / 2; },
  get cy() { return (this.top + this.bottom) / 2; },
};

export const GOAL_W = 190;
export const GOAL_DEPTH = 34;
export const BOX_W = 330;
export const BOX_D = 140;
export const PLAYER_R = 17;
export const BALL_R = 8;
export const CONTROLS_TOP = 1150;
