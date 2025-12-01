import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'

//code used from https://recharts.org/en-IN/examples/PieChartWithCustomizedLabel


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
const RADIAN = Math.PI / 180;

const BookingChart = ({ data }) => {
  if (data.length > 5) {
    // Sort descending
    data.sort((a, b) => {
      if (a.bookings < b.bookings) return 1;
      if (a.bookings > b.bookings) return -1;

      return 0;
    });


    // Select first 5, which have the greatest amount of bookings
    data = data.slice(0, 5);
  }
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value}) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">{value === 0 ? '' : value}</text>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie cx="50%" cy="50%" dataKey="bookings" labelLine={false} label={renderCustomizedLabel} data={data}>
          {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  )
}

export default BookingChart;