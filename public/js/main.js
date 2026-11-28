////// Data visualisation using D3.js library (Scatter Plot)
let dataset;

//// Retrieve raw data for scatter plot
let dataRetrieveSuccess = false;
async function getData() {
    try {
        const response = await fetch('/api/data');
        dataset = await response.json();

        // Invalid endpoint/Server error
        if (!response.ok) {
            throw new Error(dataset.error);

        } else {
            console.log(dataset);

            // Data retrieved successfully
            if (dataset.length) {
                dataRetrieveSuccess = true;

            // Data retrieved unsuccessfully
            } else {
                throw new Error("No data retrieved");
            }
        }

    } catch (error) {
        console.log(error);
    }
}

getData().then(dataResponse => {
    // Data retrieved unsuccessfully
    if (!dataRetrieveSuccess) {
        document.getElementById("error").hidden = false;
        document.getElementById("error").innerText = "Error retrieving chart data";
        return;
    }
    
    //// SVG
    // SVG configuration
    const padding = {
        top: 60,
        right: 150,
        bot: 100,
        left: 150
    };
    const height = 800;
    const width = 1600;
    
    // Set SVG configuration
    const svg = d3.select("#container")
        .append("svg")
        .attr("height", height)
        .attr("width", width);

    // Set tooltip configuration
    const tooltip = d3.select("#container")
        .append("div")
        .attr("id", "tooltip")
        .attr("class", "hidden");
    
    //// Legend
    // Legend configuration
    const legendWidth = 220;
    const colourDope = "red";
    const colourNoDope = "blue";
    
    // Set legend configuration
    const legend = d3.select("#container")
        .append("div")
        .attr("id", "legend")

        // Set legend positioning
        .style("top", padding.top + "px")
        .style("left", width - padding.right - legendWidth + "px")

        // Set legend content
        .html(
            "<div class='legend-color' style='background-color:" + colourDope + "'></div> Doping allegations" +
            "<br/><div class='legend-color' style='background-color:" + colourNoDope + "'></div> No doping allegations"
        );
    
    //// X-dimension
    // Set x-axis configuration
    const xScale = d3.scaleLinear()
        // Min and max year values
        .domain([d3.min(dataset, (data) => data.Year), d3.max(dataset, (data) => data.Year)])
        // Min and max pixel position of x-axis
        .range([padding.left, width - padding.right])
        // Ensure that start and end of x-axis contain a tickmark
        .nice();
    
    // Define placement of x-axis (bottom of SVG)
    const xAxis = d3.axisBottom(xScale)
        // "d": decimal notation, rounded to integer
        .tickFormat(d3.format("d"));

    // Draw x-axis
    svg.append("g")
        .attr("transform", "translate(0, " + (height - padding.bot) + ")")
        .attr("id", "x-axis")
        .call(xAxis);
    
    // X-axis label
    const xAxisLabelPadding = 40;
    svg.append("text")
        .text("Year")
        .attr("id", "xAxisLabel")
        .attr("transform", "translate(" + width / 2 + ", " + (height - xAxisLabelPadding) + ")");

    //// Y-dimension
    function yParseTime(time) {
        return time.split(":");
    }
    
    // Set y-axis configuration
    const yScale = d3.scaleTime()
        // Min and max cycling times
        // FCC User Story #6: Y-dimension values should be Date objects
        .domain([d3.min(dataset, (data) => new Date(1970, 0, 1, 0, yParseTime(data.Time)[0], yParseTime(data.Time)[1])),
            d3.max(dataset, (data) => new Date(1970, 0, 1, 0, yParseTime(data.Time)[0], yParseTime(data.Time)[1]))])
        // Min and max pixel position of y-axis
        // Fastest cycling time at top of y-axis, slowest at bottom
        .range([padding.top, height - padding.bot])
        // Ensure that start and end of y-axis contain a tickmark
        .nice();
    
    // Define placement of y-axis (left of SVG)
    const yAxis = d3.axisLeft(yScale)
        .tickFormat(d3.timeFormat("%M:%S"));

    // Draw y-axis
    svg.append("g")
        .attr("transform", "translate(" + padding.left + ", 0)")
        .attr("id", "y-axis")
        .call(yAxis);
    
    // Y-axis label
    const yAxisLabelPadding = 60;
    svg.append("text")
        .text("Time (min)")
        .attr("id", "yAxisLabel")
        .attr("transform", "translate(" + yAxisLabelPadding + ", " + height / 2 + ")rotate(270)");
    
    //// Scatter Plot Circles
    // Determine scatter plot circle colour
    function circleColor(doping) {
        if (doping == "") {
            return colourNoDope;
        } else {
            return colourDope;
        }
    };

    const circleRadius = 5;
    
    // Set all scatter plot circles in chart
    svg.selectAll("circle")
        .data(dataset)
        .enter()

        // Set individual scatter plot circle in chart (placement in x- and y-dimensions)
        .append("circle")
        .attr("cx", (data) => xScale(data.Year))
        .attr("cy", (data) => yScale(new Date(1970, 0, 1, 0, yParseTime(data.Time)[0], yParseTime(data.Time)[1])))

        // Set individual scatter plot circle in chart (circle radius)
        .attr("r", circleRadius)

        // Set individual scatter plot circle in chart (circle colour)
        .style("fill", (data) => circleColor(data.Doping))
        
        // Assign "class" attribute (value = "dot") to each individual scatter plot circle
        .attr("class", "dot")
        // Assign "data-xvalue" attribute (value = circle's year) to each individual scatter plot circle
        .attr("data-xvalue", (data) => data.Year)
        // Assign "data-yvalue" attribute (value = circle's cycling time) to each individual scatter plot circle
        .attr("data-yvalue", (data) => new Date(1970, 0, 1, 0, yParseTime(data.Time)[0], yParseTime(data.Time)[1]))
        
        // Set individual scatter plot circle's tooltip
        .on("mouseover", function (dataset, data) {
            // Zoom in
            d3.select(this)
                .transition()
                .duration(200)
                .attr('r', 2 * circleRadius);

            // Tooltip configuration
            const tooltipOffset = {
                right: 15
            };
            const doping = data.Doping == "" ? "" : "<br/><br/>" + data.Doping;
            
            // Set position of tooltip in x- and y-dimensions
            tooltip.style("top", yScale(new Date(1970, 0, 1, 0, yParseTime(data.Time)[0], yParseTime(data.Time)[1])) + "px")
                .style("left", xScale(data.Year) + tooltipOffset.right + "px")
                // Tooltip content
                .html(
                    data.Name + " (" + data.Nationality + ")" +
                    "<br/>Year: " + data.Year +
                    "<br/>Time: " + data.Time +
                    doping
                )
                // Assign "data-year" attribute (value = selected circle's year) to tooltip
                .attr("data-year", data.Year);
            
            // Show tooltip
            d3.select("#tooltip").classed("hidden", false);
        })
        .on("mouseout", function (dataset, data) {
            // Zoom out
            d3.select(this)
                .transition()
                .duration(200)
                .attr('r', circleRadius);

            // Hide tooltip
            d3.select("#tooltip").classed("hidden", true);
        });
})