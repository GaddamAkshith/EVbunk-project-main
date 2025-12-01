import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Label,
  CartesianGrid,
  Tooltip,
  Rectangle,
} from "recharts";

const RevenueChart = ({ data }) => {
  const renderRupee = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(value);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <Tooltip formatter={(value) => renderRupee(value)} />

        <XAxis dataKey="month" tickLine={false}>
          <Label value="Month" offset={-5} position="insideBottom" />
        </XAxis>

        <YAxis
          tickLine={false}
          axisLine={false}
          tickFormatter={renderRupee}
        />

        <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} />

        <Bar
          dataKey="revenue"
          fill="#216629"
          activeBar={<Rectangle fill="#216629" stroke="#216629" />}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default RevenueChart;
