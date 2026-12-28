export default async({shot,wait,ev})=>{await wait(500);await shot('list.png');console.log(await ev(`document.querySelectorAll('.c').length`))}
