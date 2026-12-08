import { Product } from "./models/Product.js";
import { Customer } from "./models/Customer.js";
import { Order } from "./models/Order.js";
import { Course } from "./models/Course.js";
import { Teacher } from "./models/Teacher.js";
import { Student } from "./models/Student.js";

// Варіант 2: Онлайн-магазин
const laptop = new Product("Ноутбук Apple MacBook Air M3", 46500, "Ноутбуки");
const keyboard = new Product("Механічна клавіатура Keychron K2", 3900, "Периферія");
const monitor = new Product("Монітор Dell UltraSharp 27\"", 18200, "Монітори");

const customer = new Customer("Максим Козак", "m.kozak@itcollege.lviv.ua");
const order1 = new Order(201, [laptop, keyboard]);
const order2 = new Order(202, [monitor]);

customer.addOrder(order1);
customer.addOrder(order2);

console.log("=== Онлайн-магазин (Варіант 2) ===");
console.log(laptop.getInfo());
console.log(keyboard.getInfo());
console.log(monitor.getInfo());
console.log(customer.getInfo());
console.log(customer.viewOrders());

// Варіант 1: Система управління курсами
const teacher = new Teacher("Ігор Васильович", 39);
const webCourse = new Course("Web-програмування");
const algoCourse = new Course("Алгоритми та структури даних");

teacher.addCourse(webCourse);
teacher.addCourse(algoCourse);

const student1 = new Student("Максим Козак", 19);
const student2 = new Student("Дмитро Бондар", 19);

student1.enrollCourse(webCourse);
student1.enrollCourse(algoCourse);
student2.enrollCourse(webCourse);

console.log("\n=== Система управління курсами (Варіант 1) ===");
console.log(teacher.getInfo());
console.log(student1.getInfo());
console.log(student2.getInfo());
console.log(webCourse.getInfo());
console.log(algoCourse.getInfo());

if (typeof document !== "undefined") {
  const shopOut = document.getElementById("shop-output");
  if (shopOut) {
    shopOut.textContent = [
      "Товари каталогу:",
      `  • ${laptop.getInfo()}`,
      `  • ${keyboard.getInfo()}`,
      `  • ${monitor.getInfo()}`,
      "",
      `Покупець: ${customer.getInfo()}`,
      "",
      "Замовлення:",
      customer.viewOrders()
    ].join("\n");
  }

  const courseOut = document.getElementById("course-output");
  if (courseOut) {
    courseOut.textContent = [
      teacher.getInfo(),
      "",
      "Студенти:",
      `  • ${student1.getInfo()}`,
      `  • ${student2.getInfo()}`,
      "",
      "Стан курсів:",
      `  • ${webCourse.getInfo()}`,
      `  • ${algoCourse.getInfo()}`
    ].join("\n");
  }
}
