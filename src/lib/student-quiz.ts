export const quizTopic = 'Industrial training fundamentals';
export const quizQuestions = [
  { id: 'automation-sensor', q: 'Which device reads field conditions in an automation system?', options: ['Sensor', 'Actuator', 'Relay output', 'Motor'], answer: 'Sensor' },
  { id: 'robot-tcp', q: 'What is TCP in robot programming?', options: ['Tool Center Point', 'Total Control Program', 'Torque Control Path', 'Tool Current Position'], answer: 'Tool Center Point' },
  { id: 'lean-5s', q: 'Which Lean method focuses on workplace organization?', options: ['5S', 'TCP', 'SCADA', 'PID'], answer: '5S' },
] as const;
export function scoreQuiz(answers: Record<string, string>) {
  return { score: quizQuestions.filter(q => answers[q.id] === q.answer).length, total: quizQuestions.length };
}
export function clampPage(page: number, total: number) {
  return Math.max(0, Math.min(Math.floor(page), Math.max(0, total - 1)));
}
