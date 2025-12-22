import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
// import Grid2 from "@mui/material/Grid2";
import Typography from "@mui/material/Typography";
// import logo from "@/main/app/assets/img/404_image.svg";
import { EmptyLayout } from "@/main/layouts/EmptyLayout";
import { Grid } from "@mui/material";

const Page404 = () => {
	return (
		<EmptyLayout>
			<Container maxWidth={"xl"} sx={{ backgroundColor: "#4E83E3" }}>
				<Grid container justifyContent="space-around" alignItems="center" height="100vh" display="flex" flexDirection="row">
					<Box
						sx={{
							background: "white",
							width: "500px",
							height: "80vh",
							borderRadius: "1rem",
							justifyContent: "center",
							display: "grid",
							placeContent: "center",
						}}
					>
						<Typography
							variant="h4"
							component="p"
							fontWeight={"600"}
							height={"14.9"}
							fontSize={"3rem"}
							lineHeight={"34px"}
							textAlign={"center"}
							paddingTop={"1.5rem"}
							color={"#263238"}
						>
							404 OOPS!
						</Typography>
						<Typography
							variant="h4"
							component="p"
							fontWeight={"600"}
							height={"14.9"}
							fontSize={"25px"}
							lineHeight={"34px"}
							textAlign={"center"}
							paddingTop={"1.5rem"}
							color={"#263238"}
						>
							PAGE NO FOUND
						</Typography>
					</Box>

					<Box
						sx={{
							padding: "2rem",
							borderRadius: "50%",
							background: "#7AA6F8",
						}}
					>
						{/* <img width={500} src={logo} alt="" /> */}
					</Box>
				</Grid>
			</Container>
		</EmptyLayout>
	);
};

export default Page404;
