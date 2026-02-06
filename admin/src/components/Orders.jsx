/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from "react"
import { StoreContext } from "../context/StoredContext";
import { useNavigate } from "react-router-dom";
import order_img from '../assets/images/orders.png'

function Orders() {

  const { setActiveLink, checkAuth, getOrders, orders, statusChange } = useContext(StoreContext);
  const navigate = useNavigate();

  useEffect(() => {
    if(!checkAuth()){
      navigate('/');
    }
    else{
      loadData();
    }
  },[]);

  async function loadData() {
    setActiveLink('order');
    await getOrders();
  }

  // Refresh orders every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (checkAuth()) {
        getOrders();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const OrderInfoCard = ({order}) => {

    const [foodStatus, setFoodStatus] = useState(order.status);

    const onChangeHandler = async (event, orderId) => {
      const food_status = event.target.value;
      setFoodStatus(food_status);
      await statusChange(food_status, orderId);
      // Refresh orders after status update
      await getOrders();
    }

    // Calculate total items
    const totalItems = order.items.reduce((sum, item) => sum + (item.quantity || 1), 0);

    // Create dishes string
    let dishes = "";
    order.items.forEach((item, index) => {
      dishes += `${item.title} (x${item.quantity || 1})`;
      if (index < order.items.length - 1) dishes += ", ";
    });

    // Format date
    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    return (
      <div className="order-card">
        <img src={order_img} className="w-12 sm:w-16" alt="" />
        
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-xs sm:text-sm">{dishes}</p>
          <div className="flex justify-between sm:justify-start sm:gap-4">
            <p className="font-bold">&#8377; {order.amount}</p>
            <p>Items: {totalItems}</p>
          </div>
          <p className={`text-xs ${order.payment ? 'text-green-600' : 'text-orange-600'} font-semibold`}>
            {order.payment ? 'Paid' : 'COD'}
          </p>
          <p className="text-xs text-gray-600">{formatDate(order.date)}</p>
        </div>
        
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-xs sm:text-sm">{`${order.address.fname} ${order.address.lname}`}</p>
          <p className="text-xs">{order.address.street}</p>
          <p className="text-xs">{`${order.address.city} - ${order.address.zipcode}`}</p>
          <p className="text-xs">{order.address.state}</p>
          <p className="text-xs font-semibold">📞 {order.address.phone}</p>
        </div>
        
        <select 
          name="status" 
          id="status" 
          value={foodStatus} 
          onChange={(e) => onChangeHandler(e, order._id)}
          className={`
            ${foodStatus === 'Food Processing' ? 'bg-yellow-600' : ''}
            ${foodStatus === 'Out for delivery' ? 'bg-blue-600' : ''}
            ${foodStatus === 'Delivered' ? 'bg-green-600' : ''}
          `}
        >
          <option value="Food Processing">Food Processing</option>
          <option value="Out for delivery">Out for delivery</option>
          <option value="Delivered">Delivered</option>
        </select>
      </div>
    )
  }

  return (
    <div className="w-full px-2">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Orders Management</h1>
        <button 
          onClick={loadData}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl text-gray-600">No orders yet</p>
        </div>
      ) : (
        <div className="order-container">
          {/* Sort orders by date (newest first) */}
          {orders
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map((e, i) => (
              <OrderInfoCard order={e} key={i + "order"} i={i} />
            ))
          }
        </div>
      )}

      {/* Orders Summary */}
      <div className="mt-6 bg-white p-4 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-3">Orders Summary</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">
              {orders.filter(o => o.status === 'Food Processing').length}
            </p>
            <p className="text-sm text-gray-600">Processing</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {orders.filter(o => o.status === 'Out for delivery').length}
            </p>
            <p className="text-sm text-gray-600">Out for Delivery</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {orders.filter(o => o.status === 'Delivered').length}
            </p>
            <p className="text-sm text-gray-600">Delivered</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{orders.length}</p>
            <p className="text-sm text-gray-600">Total Orders</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Orders