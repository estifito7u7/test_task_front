import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";

import Typography from "@mui/material/Typography";
// import logo from "@/main/app/assets/img/404_image.svg";

import { useLocation, useNavigate } from "react-router-dom";
import { EmptyLayout } from "@/main/layouts/EmptyLayout";
import { Grid } from "@mui/material";

const Page403 = () => {
	const location = useLocation();
	// const navigate = useNavigate();
	const returnAnywhere = () => {
		// location.pathname === "/403" ? navigate(-1) : keycloak.logout();
	};
	return (
		<EmptyLayout>
			<Container maxWidth={"xl"} sx={{ backgroundColor: "#4E83E3" }}>
				<Grid container justifyContent="space-around" alignItems="center" height="100vh" display="flex" flexDirection="row">
					<Box
						sx={{
							padding: "2rem",
							borderRadius: "50%",
							background: "#7AA6F8",
						}}
					>
						{/* <img width={500} src={logo} alt="" /> */}
					</Box>
					<Box
						sx={{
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
							You shall not pass!
						</Typography>
						<Typography fontWeight={"600"} fontSize={200} textAlign={"center"} color={"#263238"}>
							403
						</Typography>
						<Typography fontWeight={"600"} fontSize={30} lineHeight={"50px"} textAlign={"center"} color={"#263238"}>
							We are sorry,but you do not have access to this page or resource
						</Typography>
						<Box sx={{ display: "flex", justifyContent: "center" }}>
							<Button
								sx={{
									mt: 2,
									boxShadow: "none",
									textTransform: "none",
									color: "#263238",
									background: "white",
									"&:hover": {
										backgroundColor: "white",
									},
								}}
								variant="contained"
								onClick={returnAnywhere}
							>
								{location.pathname === "/403" ? "Back" : "Back to login"}
							</Button>
						</Box>
					</Box>
				</Grid>
			</Container>
		</EmptyLayout>
	);
};

export default Page403;
