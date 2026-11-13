/* eslint-disable react-hooks/exhaustive-deps */
// /* eslint-disable react-hooks/purity */
// import { useState } from "react"
// import { Chart, registerables } from "chart.js"
// import { Pie } from "react-chartjs-2"

// Chart.register(...registerables)

// const InstructorChart = ({ courses }) => {
//   const [currChart, setCurrChart] = useState("students")

//   // Function to generate random colors for the chart
//   const generateRandomColors = (numColors) => {
//     const colors = []
//     for (let i = 0; i < numColors; i++) {
//       const color = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(
//         Math.random() * 256
//       )}, ${Math.floor(Math.random() * 256)})`
//       colors.push(color)
//     }
//     return colors
//   }

//   // Data for the chart displaying student information
//   const chartDataStudents = {
//     labels: courses.map((course) => course.courseName),
//     datasets: [
//       {
//         data: courses.map((course) => course.totalStudentsEnrolled),
//         backgroundColor: generateRandomColors(courses.length),
//       },
//     ],
//   }

//   // Data for the chart displaying income information
//   const chartIncomeData = {
//     labels: courses.map((course) => course.courseName),
//     datasets: [
//       {
//         data: courses.map((course) => course.totalAmountGenerated),
//         backgroundColor: generateRandomColors(courses.length),
//       },
//     ],
//   }

//   // Options for the chart
//   const options = {
//     maintainAspectRatio: false,
//   }
//   return (
//     <div className="flex flex-1 flex-col gap-y-4 rounded-md bg-richblack-800 p-6">
//       <p className="text-lg font-bold text-richblack-5">Visualize</p>
//       <div className="space-x-4 font-semibold">
//         {/* Button to switch to the "students" chart */}
//         <button
//           onClick={() => setCurrChart("students")}
//           className={`rounded-sm p-1 px-3 transition-all duration-200 ${
//             currChart === "students"
//               ? "bg-richblack-700 text-yellow-50"
//               : "text-yellow-400"
//           }`}
//         >
//           Students
//         </button>
//         {/* Button to switch to the "income" chart */}
//         <button
//           onClick={() => setCurrChart("income")}
//           className={`rounded-sm p-1 px-3 transition-all duration-200 ${
//             currChart === "income"
//               ? "bg-richblack-700 text-yellow-50"
//               : "text-yellow-400"
//           }`}
//         >
//           Income
//         </button>
//       </div>
//       <div className="relative mx-auto aspect-square h-full w-full">
//         {/* Render the Pie chart based on the selected chart */}
//         <Pie
//           data={currChart === "students" ? chartDataStudents : chartIncomeData}
//           options={options}
//         />
//       </div>
//     </div>
//   )
// }

// export default InstructorChart








import { useMemo, useState } from "react";
import { Chart, registerables } from "chart.js";
import { Pie } from "react-chartjs-2";

Chart.register(...registerables);

// Consistent colors for courses
const chartColors = [
  "#FFD60A",
  "#00B4D8",
  "#FF6B6B",
  "#845EC2",
  "#00C9A7",
  "#FF9671",
  "#4D96FF",
  "#C34A36",
];

const InstructorChart = ({ courses = [] }) => {
  const [currChart, setCurrChart] = useState("students");

  const safeCourses = Array.isArray(courses) ? courses : [];

  const totalStudents = safeCourses.reduce(
    (acc, course) => acc + (course.totalStudentsEnrolled || 0),
    0
  );

  const totalIncome = safeCourses.reduce(
    (acc, course) => acc + (course.totalAmountGenerated || 0),
    0
  );

  const chartData = useMemo(() => {
    const isStudents = currChart === "students";

    return {
      labels: safeCourses.map((course) => course.courseName),
      datasets: [
        {
          label: isStudents ? "Students" : "Income",
          data: safeCourses.map((course) =>
            isStudents
              ? course.totalStudentsEnrolled || 0
              : course.totalAmountGenerated || 0
          ),
          backgroundColor: safeCourses.map(
            (_, index) => chartColors[index % chartColors.length]
          ),
          borderColor: "#161D29",
          borderWidth: 4,
          hoverOffset: 12,
          borderRadius: 5,
          spacing: 3,
        },
      ],
    };
  }, [safeCourses, currChart]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#DBDDEA",
          padding: 20,
          usePointStyle: true,
          pointStyle: "circle",
          font: {
            size: 12,
            weight: "500",
          },
        },
      },
      tooltip: {
        backgroundColor: "#000814",
        titleColor: "#FFD60A",
        bodyColor: "#FFFFFF",
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
      },
    },
  };

  const hasData = chartData.datasets[0].data.some(
    (value) => value > 0
  );

  return (
    <div className="flex flex-1 flex-col rounded-xl border border-richblack-700 bg-richblack-800 p-5 shadow-md sm:p-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-richblack-5">
            Visualize
          </h2>
          <p className="mt-1 text-sm text-richblack-300">
            Your course performance overview
          </p>
        </div>

        {/* Chart Toggle */}
        <div className="flex rounded-lg bg-richblack-900 p-1">
          <button
            onClick={() => setCurrChart("students")}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition-all duration-200 ${
              currChart === "students"
                ? "bg-yellow-50 text-richblack-900 shadow"
                : "text-richblack-200 hover:text-white"
            }`}
          >
            Students
          </button>

          <button
            onClick={() => setCurrChart("income")}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition-all duration-200 ${
              currChart === "income"
                ? "bg-yellow-50 text-richblack-900 shadow"
                : "text-richblack-200 hover:text-white"
            }`}
          >
            Income
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-6 rounded-lg bg-richblack-900 p-4">
        <p className="text-sm text-richblack-300">
          {currChart === "students"
            ? "Total Students Enrolled"
            : "Total Income Generated"}
        </p>

        <p className="mt-1 text-2xl font-bold text-yellow-50">
          {currChart === "students"
            ? totalStudents
            : `Rs. ${totalIncome.toLocaleString("en-IN")}`}
        </p>
      </div>

      {/* Chart */}
      <div className="mt-6 flex min-h-62.5 flex-1 items-center justify-center">
        {hasData ? (
          <div className="relative h-75 w-full max-w-105 p-6">
            <Pie data={chartData} options={options} />
          </div>
        ) : (
          <div className="flex h-75 flex-col items-center justify-center text-center">
            <p className="text-4xl">📊</p>
            <p className="mt-4 font-semibold text-richblack-50">
              No Data Available
            </p>
            <p className="mt-2 text-sm text-richblack-300">
              Data will appear when students enroll in your courses.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 border-t border-richblack-700 pt-4">
        <p className="text-xs text-richblack-400">
          Showing statistics across {safeCourses.length} courses
        </p>
      </div>

    </div>
  );
};

export default InstructorChart;
