// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title WETH9
 * @dev Wrapped Ether 合约 - 用于将 ETH 包装成 ERC20 代币
 * 这是一个简化的 WETH 实现，供本地测试使用
 */
contract WETH9 {
    string public name = "Wrapped Ether";
    string public symbol = "WETH";
    uint8 public decimals = 18;

    event Approval(address indexed src, address indexed guy, uint256 wad);
    event Transfer(address indexed src, address indexed dst, uint256 wad);
    event Deposit(address indexed dst, uint256 wad);
    event Withdrawal(address indexed src, uint256 wad);

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    receive() external payable {
        deposit();
    }

    /**
     * @dev 将 ETH 存入合约，获得等量的 WETH
     */
    function deposit() public payable {
        balanceOf[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    /**
     * @dev 销毁 WETH，取回等量的 ETH
     * @param wad 取款数量
     */
    function withdraw(uint256 wad) public {
        require(balanceOf[msg.sender] >= wad, "WETH9: insufficient balance");
        balanceOf[msg.sender] -= wad;
        (bool success, ) = payable(msg.sender).call{value: wad}("");
        require(success, "WETH9: ETH transfer failed");
        emit Withdrawal(msg.sender, wad);
    }

    /**
     * @dev 返回合约持有的 ETH 总量（即 WETH 总供应量）
     */
    function totalSupply() public view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev 授权其他地址使用代币
     * @param guy 被授权地址
     * @param wad 授权数量
     */
    function approve(address guy, uint256 wad) public returns (bool) {
        allowance[msg.sender][guy] = wad;
        emit Approval(msg.sender, guy, wad);
        return true;
    }

    /**
     * @dev 转移代币
     * @param dst 目标地址
     * @param wad 转移数量
     */
    function transfer(address dst, uint256 wad) public returns (bool) {
        return transferFrom(msg.sender, dst, wad);
    }

    /**
     * @dev 从指定地址转移代币
     * @param src 源地址
     * @param dst 目标地址
     * @param wad 转移数量
     */
    function transferFrom(
        address src,
        address dst,
        uint256 wad
    ) public returns (bool) {
        require(balanceOf[src] >= wad, "WETH9: insufficient balance");

        if (src != msg.sender && allowance[src][msg.sender] != type(uint256).max) {
            require(allowance[src][msg.sender] >= wad, "WETH9: insufficient allowance");
            allowance[src][msg.sender] -= wad;
        }

        balanceOf[src] -= wad;
        balanceOf[dst] += wad;

        emit Transfer(src, dst, wad);

        return true;
    }
}
