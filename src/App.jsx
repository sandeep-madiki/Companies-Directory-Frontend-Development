import { useEffect, useState, useMemo } from "react";
import "./App.css";
import { CiSearch } from "react-icons/ci";
import { AiOutlineSortAscending } from "react-icons/ai";
import { TbSortDescendingLetters } from "react-icons/tb";

const industries = [
  "Edutech",
  "Healthcare",
  "Education",
  "Retail",
  "Manufacturing",
  "Logistics",
  "Energy",
  "Agriculture",
  "Telecom",
  "Software",
  "Finance",
];

const locations = [
  "Hyderabad, India",
  "Mumbai, India",
  "Pune, India",
  "Chennai, India",
  "Delhi, India",
  "Kolkata, India",
  "Ahmedabad, India",
  "Noida, India",
  "Gurgaon, India",
  "Bangalore, India",
];

function App() {
  const [searchVal, setSearchVal] = useState("");
  const [companiesData, setCompaniesData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [order, setOrder] = useState("");
  const [apiFailed, setApiFailed] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  const fetchAPIData = () => {
    setIsLoading(true);
    setApiFailed(false);
    fetch("/companies.json")
      .then((res) => res.json())
      .then((data) => {
        setCompaniesData(data.companies);
        setApiFailed(false);
      })
      .catch((e) => {
        console.error(e);
        setApiFailed(true);
        setIsLoading(false);
      });
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(true);
      fetchAPIData();
    }, 0);
  }, []);

  const filteredData = (companiesData || []).filter((company) => {
    const companyName = company.name
      .toLowerCase()
      .includes(searchVal.toLowerCase());
    const location = company.location
      .toLowerCase()
      .includes(searchVal.toLowerCase());
    const industry = company.industry
      .toLowerCase()
      .includes(searchVal.toLowerCase());
    const employees = company.employees
      .toString()
      .toLowerCase()
      .includes(searchVal.toLowerCase());
    const foundedIn = company.founded
      .toString()
      .toLowerCase()
      .includes(searchVal.toLowerCase());

    const industryMatch = selectedIndustry
      ? company.industry.toLowerCase() === selectedIndustry.toLowerCase()
      : true;

    const locationMatch = selectedLocation
      ? company.location.toLowerCase() === selectedLocation.toLowerCase()
      : true;

    return (
      (companyName || location || industry || employees || foundedIn) &&
      industryMatch &&
      locationMatch
    );
  });

  const sortedData = useMemo(() => {
    if (order === "ASC") {
      return [...filteredData].sort((a, b) => a.name.localeCompare(b.name));
    } else if (order === "DSC") {
      return [...filteredData].sort((a, b) => b.name.localeCompare(a.name));
    }
    return [...filteredData];
  }, [order, filteredData]);

  const [itemsPerPage] = useState(10);
  const [pageIndex, setPageIndex] = useState(1);

  const paginatedData = sortedData.slice(
    (pageIndex - 1) * itemsPerPage,
    pageIndex * itemsPerPage
  );

  const totalButton = Math.ceil((filteredData.length || 0) / itemsPerPage);

  if (apiFailed) {
    return (
      <div
        className="flex flex-col justify-center items-center"
        style={{ height: "250px" }}
      >
        <div>
          <div>Data not found</div>
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white py-1.5 px-4 rounded ms-2"
            onClick={() => {
              fetchAPIData();
            }}
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center py-10 px-5 md:px-10 lg:px-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center my-5">
        <h1 className="font-semibold">Companies Directory</h1>
        <div className="flex flex-col md:flex-row md:items-center">
          <div className="border border-black-500 py-1 px-2 flex items-center rounded">
            <CiSearch className="me-2" />
            <input
              type="search"
              value={searchVal}
              onChange={(e) => {
                setPageIndex(1);
                setSearchVal(e.target.value);
              }}
              style={{ outline: "none" }}
              className=""
              placeholder="Search with name, location, industry..."
            />
          </div>

          <div className="flex items-center">
            <select
              onChange={(e) => setSelectedIndustry(e.target.value)}
              value={selectedIndustry}
              className="w-[50%] border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 md:ms-2 mt-1"
            >
              <option value="">All Industries</option>
              {industries.map((each) => (
                <option value={each} key={each}>
                  {each}
                </option>
              ))}
            </select>

            <select
              onChange={(e) => setSelectedLocation(e.target.value)}
              value={selectedLocation}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ms-2 mt-1"
            >
              <option value="">All Locations</option>
              {locations.map((each) => (
                <option value={each} key={each}>
                  {each}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center">
            <button
              className="bg-gray-400 hover:bg-gray-600 text-white py-1.5 px-4 rounded md:ms-2 mt-1"
              onClick={() => {
                setSelectedIndustry("");
                setSelectedLocation("");
                setSearchVal("");
              }}
            >
              Clear Filters
            </button>

            <button
              className="bg-blue-500 hover:bg-blue-700 text-white py-1.5 px-4 rounded ms-2 mt-1"
              onClick={() => {
                fetchAPIData();
              }}
            >
              Reload
            </button>
          </div>
        </div>
      </div>
      {isLoading ? (
        <div
          className="flex flex-col justify-center items-center"
          style={{ height: "250px" }}
        >
          <div className="animate-spin inline-block size-6 border-3 rounded-full text-blue-600  border-t-transparent"></div>
          <span>Fetching data...</span>
        </div>
      ) : (
        <>
          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse border border-gray-400">
              <thead>
                <tr>
                  <th className="border border-gray-300 py-2 px-4 text-start bg-gray-200 min-w-[200px] flex items-center">
                    Company Name
                    <div className="ms-2 flex items-center">
                      <button
                        onClick={() => {
                          if (order === "ASC") {
                            setOrder("");
                          } else {
                            setOrder("ASC");
                          }
                        }}
                        className={`me-1 ${
                          order === "ASC" ? "bg-blue-300 p-1 rounded" : ""
                        }`}
                      >
                        <AiOutlineSortAscending />
                      </button>
                      <button
                        onClick={() => {
                          if (order === "DSC") {
                            setOrder("");
                          } else {
                            setOrder("DSC");
                          }
                        }}
                        className={`${
                          order === "DSC" ? "bg-blue-300 p-1 rounded" : ""
                        }`}
                      >
                        <TbSortDescendingLetters />
                      </button>
                    </div>
                  </th>
                  <th className="border border-gray-300 py-2 px-4 text-start bg-gray-200 min-w-[200px]">
                    Location
                  </th>
                  <th className="border border-gray-300 py-2 px-4 text-start bg-gray-200 min-w-[200px]">
                    Industry
                  </th>
                  <th className="border border-gray-300 py-2 px-4 text-start bg-gray-200 min-w-[200px]">
                    Employees
                  </th>
                  <th className="border border-gray-300 py-2 px-4 text-start bg-gray-200 min-w-[150px]">
                    Founded In
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedData.map((company) => (
                  <tr key={company.id}>
                    <td className="border border-gray-300 py-2 px-4 text-start">
                      {company.name}
                    </td>
                    <td className="border border-gray-300 py-2 px-4 text-start">
                      {company.location}
                    </td>
                    <td className="border border-gray-300 py-2 px-4 text-start">
                      {company.industry}
                    </td>
                    <td className="border border-gray-300 py-2 px-4 text-start">
                      {company.employees}
                    </td>
                    <td className="border border-gray-300 py-2 px-4 text-start">
                      {company.founded}
                    </td>
                  </tr>
                ))}
                {paginatedData.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center">
                      <p className="text-gray-500">
                        No data matched with the search term
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-center flex-wrap py-5">
            {Array.from({ length: totalButton }).map((each, i) => (
              <button
                className={`bg-blue-500 hover:bg-blue-700 text-white py-2 px-4 rounded ml-3 mt-3 ${
                  pageIndex === i + 1 ? "font-bold bg-blue-700" : "font-thin"
                }`}
                key={i + 1}
                onClick={() => {
                  setPageIndex(i + 1);
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
